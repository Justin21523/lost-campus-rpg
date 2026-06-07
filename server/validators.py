import json
import re
from datetime import datetime, timezone

MAX_TEXT_LENGTH = 800


def _strip_json_fences(text: str) -> str:
    """Remove markdown code fences if the LLM wrapped output in them."""
    return re.sub(r"^```(?:json)?\n?|```$", "", text.strip(), flags=re.MULTILINE).strip()


def _balanced_span(text: str, start: int) -> int | None:
    """Return the index just past the bracket that balances text[start], honouring
    string literals/escapes. None if the structure is unbalanced (e.g. truncated)."""
    depth = 0
    in_str = False
    esc = False
    for i in range(start, len(text)):
        ch = text[i]
        if in_str:
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == '"':
                in_str = False
            continue
        if ch == '"':
            in_str = True
        elif ch in "{[":
            depth += 1
        elif ch in "}]":
            depth -= 1
            if depth == 0:
                return i + 1
    return None


def _remove_trailing_commas(s: str) -> str:
    """Drop trailing commas before } or ] — a very common local-model JSON defect."""
    return re.sub(r",(\s*[}\]])", r"\1", s)


def _extract_json(raw: str):
    """Tolerantly parse a JSON object/array out of a raw LLM response.

    Real local models (Qwen2.5-14B Q4) frequently wrap JSON in prose, markdown
    fences, or trailing commas, or truncate large outputs. This strips fences,
    isolates the first balanced {...}/[...] span, removes trailing commas, then
    parses — raising a clear, actionable error when the output is unrecoverable.
    """
    if not raw or not raw.strip():
        raise ValueError("LLM returned an empty response.")
    text = _strip_json_fences(raw)

    start = next((i for i, ch in enumerate(text) if ch in "{["), None)
    if start is None:
        raise ValueError("No JSON object/array found in the LLM response.")

    end = _balanced_span(text, start)
    if end is None:
        raise ValueError(
            "LLM JSON looks truncated or unbalanced — try raising LLM_MAX_TOKENS "
            "or the llama.cpp --ctx-size."
        )

    candidate = _remove_trailing_commas(text[start:end])
    try:
        return json.loads(candidate)
    except json.JSONDecodeError as exc:
        raise ValueError(f"Could not parse LLM JSON: {exc.msg} (position {exc.pos}).")


# ── Shared cleaning helpers (Phase 53/54) ──────────────────────────────────────
_ID_RE = re.compile(r"^[a-z][a-z0-9_]*$")


def clean_id(val: object) -> str:
    s = str(val or "").strip().lower().replace(" ", "_").replace("-", "_")
    return s if _ID_RE.match(s) else (re.sub(r"[^a-z0-9_]", "", s) or "unknown")


def clean_str(val: object, cap: int) -> str:
    return str(val or "")[:cap].strip()


def force_review(entity: dict) -> dict:
    entity["needsReview"] = True
    return entity


def clean_pos(val: object) -> list:
    if isinstance(val, list) and len(val) >= 3:
        try:
            return [float(val[0]), float(val[1]), float(val[2])]
        except (TypeError, ValueError):
            pass
    return [0.0, 0.0, 0.0]


def clean_rect(val: object) -> dict:
    r = val if isinstance(val, dict) else {}
    def f(k, default):
        try:
            return float(r.get(k, default))
        except (TypeError, ValueError):
            return float(default)
    return {"x": f("x", 0), "z": f("z", 0), "w": f("w", 6), "d": f("d", 6)}


def validate_dialogue_text(raw: str) -> str:
    text = raw.strip()
    if len(text) > MAX_TEXT_LENGTH:
        text = text[:MAX_TEXT_LENGTH].rstrip() + "…"
    if not text:
        raise ValueError("Empty dialogue text from LLM")
    return text


_VALID_EMOTIONS = {
    "neutral", "happy", "worried", "suspicious",
    "excited", "tired", "angry", "mysterious",
}
_VALID_NEXT_ACTIONS = {
    "none", "offer_quest", "give_hint",
    "warn_player", "ask_question", "end_conversation",
}


def validate_dialogue_draft(raw: str) -> dict:
    """Parse and validate Phase 43 dialogue JSON output.

    Returns dict with keys: lines, suggestedEmotion, suggestedNextAction.
    """
    data = _extract_json(raw)
    lines = data.get("lines", [])
    if not isinstance(lines, list) or not lines:
        raise ValueError("'lines' must be a non-empty list")
    lines = [str(l)[:300].strip() for l in lines[:4] if str(l).strip()]
    if not lines:
        raise ValueError("All generated lines were empty after cleaning")
    emotion = str(data.get("suggestedEmotion", "neutral")).lower()
    next_action = str(data.get("suggestedNextAction", "none")).lower()
    # Phase 100 — optional structured choice carrying a whitelisted effect. The frontend
    # re-validates target ids; anything malformed is dropped (choice = None).
    choice = None
    raw_choice = data.get("choice")
    if isinstance(raw_choice, dict):
        text = str(raw_choice.get("text", "")).strip()[:80]
        effect_type = str(raw_choice.get("effectType", "")).strip()
        effect_target = raw_choice.get("effectTarget")
        if text and effect_type in _DIALOGUE_EFFECT_WHITELIST:
            choice = {
                "text": text,
                "effectType": effect_type,
                "effectTarget": str(effect_target).strip()[:80] if effect_target else None,
            }
    return {
        "lines": lines,
        "suggestedEmotion": emotion if emotion in _VALID_EMOTIONS else "neutral",
        "suggestedNextAction": next_action if next_action in _VALID_NEXT_ACTIONS else "none",
        "choice": choice,
    }


# Phase 100 — effect types an LLM dialogue choice may carry (frontend re-validates targets).
_DIALOGUE_EFFECT_WHITELIST: frozenset[str] = frozenset({"startQuest", "setWorldFlag", "discoverYokai"})


def validate_quest_draft_v44(raw: str) -> dict:
    from schemas import OBJECTIVE_TYPE_WHITELIST, QUEST_CATEGORIES, QUEST_DIFFICULTIES
    data = _extract_json(raw)

    quests_raw = data if isinstance(data, list) else data.get("quests", [data])

    validated: list[dict] = []
    errors: list[str] = []
    for draft in quests_raw[:3]:
        objectives: list[dict] = []
        for obj in draft.get("objectives", [])[:6]:
            obj_type = str(obj.get("type", "")).strip()
            if obj_type not in OBJECTIVE_TYPE_WHITELIST:
                errors.append(f"Rejected invalid objective type: '{obj_type}'")
                continue
            objectives.append({
                "type": obj_type,
                "description": str(obj.get("description", ""))[:200].strip(),
                "targetId": obj.get("targetId"),
                "targetCount": obj.get("targetCount"),
            })

        category   = str(draft.get("category", "side")).lower()
        difficulty = str(draft.get("estimatedDifficulty", "medium")).lower()
        try:
            req_level = max(1, min(50, int(draft.get("requiredPlayerLevel", 1))))
        except (TypeError, ValueError):
            req_level = 1
        validated.append({
            "title":              str(draft.get("title", ""))[:120].strip(),
            "description":        str(draft.get("description", ""))[:600].strip(),
            "category":           category if category in QUEST_CATEGORIES else "side",
            "startingNPCId":      draft.get("startingNPCId"),
            "recommendedAreaId":  str(draft.get("recommendedAreaId", "")).strip(),
            "objectives":         objectives,
            "rewards":            [str(r)[:100] for r in draft.get("rewards", [])[:5]],
            "relatedYokaiIds":    [str(y)[:80]  for y in draft.get("relatedYokaiIds", [])[:4]],
            "estimatedDifficulty":difficulty if difficulty in QUEST_DIFFICULTIES else "medium",
            "requiredPlayerLevel":req_level,
            "tags":               [str(t)[:40]  for t in draft.get("tags", [])[:8]],
            "proposedNewContent": [str(c)[:100] for c in draft.get("proposedNewContent", [])[:3]],
        })
    return {
        "drafts": validated,
        "validationErrors": errors,
        "validationPassed": len(validated) > 0,
    }


def validate_event_narration(raw: str) -> str:
    text = raw.strip()
    if len(text) > MAX_TEXT_LENGTH:
        text = text[:MAX_TEXT_LENGTH].rstrip() + "…"
    if not text:
        raise ValueError("Empty narration from LLM")
    return text


def validate_event_narration_v45(raw: str) -> dict:
    """Parse and validate Phase 45 event narration JSON output."""
    data = _extract_json(raw)
    narration   = str(data.get("narration", ""))[:400].strip()
    short_text  = str(data.get("shortToastText", ""))[:80].strip()
    log_text    = str(data.get("eventLogText", ""))[:220].strip()
    follow_hint = str(data.get("suggestedFollowUpHint", ""))[:200].strip()
    if not narration:
        raise ValueError("Empty narration in LLM response")
    return {
        "narration":             narration,
        "shortToastText":        short_text or narration[:40],
        "eventLogText":          log_text   or narration[:120],
        "suggestedFollowUpHint": follow_hint,
    }


def validate_battle_director(raw: str) -> dict:
    """Phase 75 — parse/clamp the LLM battle-director output (flavor text only)."""
    data = _extract_json(raw)
    lines = data.get("dialogueLines", [])
    if not isinstance(lines, list):
        lines = [lines]
    lines = [str(x)[:120].strip() for x in lines if str(x).strip()][:3]
    try:
        confidence = float(data.get("confidence", 0.5))
    except (TypeError, ValueError):
        confidence = 0.5
    return {
        "dialogueLines": lines,
        "suggestedEnemyIntent": str(data.get("suggestedEnemyIntent", ""))[:160].strip(),
        "suggestedBattleEvent": str(data.get("suggestedBattleEvent", ""))[:48].strip(),
        "narrativeText": str(data.get("narrativeText", ""))[:300].strip(),
        "confidence": max(0.0, min(1.0, confidence)),
        "needsValidation": bool(data.get("needsValidation", True)),
    }


def validate_activity_director(raw: str) -> dict:
    """Phase 83 — parse/clamp the LLM activity-director output (suggestion + flavor only)."""
    data = _extract_json(raw)

    def _list(key: str, max_items: int, cap: int) -> list:
        items = data.get(key, [])
        if not isinstance(items, list):
            items = [items]
        return [str(x)[:cap].strip() for x in items if str(x).strip()][:max_items]

    try:
        confidence = float(data.get("confidence", 0.5))
    except (TypeError, ValueError):
        confidence = 0.5
    return {
        "suggestedActivityType": str(data.get("suggestedActivityType", ""))[:32].strip(),
        "activityTitle": str(data.get("activityTitle", ""))[:80].strip(),
        "introNarration": str(data.get("introNarration", ""))[:400].strip(),
        "rivalLines": _list("rivalLines", 4, 160),
        "participantLines": _list("participantLines", 4, 160),
        "resultCommentaryTemplates": _list("resultCommentaryTemplates", 4, 160),
        "suggestedTags": _list("suggestedTags", 6, 24),
        "confidence": max(0.0, min(1.0, confidence)),
        "needsValidation": bool(data.get("needsValidation", True)),
    }


def validate_yokai_codex(raw: str) -> dict:
    data = _extract_json(raw)
    return {
        "shortDescription": str(data.get("shortDescription", ""))[:300],
        "discoveryHint": str(data.get("discoveryHint", "???"))[:200],
    }


def validate_yokai_codex_v46(raw: str) -> dict:
    data = _extract_json(raw)

    def _s(key: str, cap: int) -> str:
        return str(data.get(key, ""))[:cap].strip()

    short_desc = _s("shortDescription", 200)
    if not short_desc:
        raise ValueError("Empty shortDescription in LLM response")

    warning_raw = data.get("warningNotes", [])
    warnings: list[str] = (
        [str(w)[:120].strip() for w in warning_raw[:3] if str(w).strip()]
        if isinstance(warning_raw, list)
        else []
    )

    return {
        "shortDescription": short_desc,
        "longDescription":  _s("longDescription",  400),
        "habitatHint":      _s("habitatHint",       200),
        "friendshipHint":   _s("friendshipHint",    200),
        "dispatchHint":     _s("dispatchHint",      200),
        "battleHint":       _s("battleHint",        200),
        "bossHint":         _s("bossHint",          200),
        "discoveryHint":    _s("discoveryHint",     200),
        "warningNotes":     warnings,
    }


def validate_dispatch_report(raw: str) -> dict:
    data = _extract_json(raw)
    return {
        "reportText": str(data.get("reportText", ""))[:500],
        "flavorLine": str(data.get("flavorLine", ""))[:200],
    }


def validate_world_pack_v50(raw: str, metadata: dict, content_budget: dict) -> dict:
    """Parse LLM world pack JSON and return a cleaned GeneratedWorldPackDraft-shaped dict.

    Injects metadata and contentBudget (not generated by the LLM).
    Forces safety fields on all entities.
    """
    data = _extract_json(raw)

    _ID_RE = re.compile(r"^[a-z][a-z0-9_]*$")

    def _clean_id(val: object) -> str:
        s = str(val or "").strip().lower().replace(" ", "_").replace("-", "_")
        return s if _ID_RE.match(s) else re.sub(r"[^a-z0-9_]", "", s) or "unknown"

    def _clean_str(val: object, cap: int) -> str:
        return str(val or "")[:cap].strip()

    def _force_review(entity: dict) -> dict:
        entity["needsReview"] = True
        return entity

    def _clean_pos(val: object) -> list:
        if isinstance(val, list) and len(val) >= 3:
            try:
                return [float(val[0]), float(val[1]), float(val[2])]
            except (TypeError, ValueError):
                pass
        return [0.0, 0.0, 0.0]

    # ── zones ─────────────────────────────────────────────────────────────────
    zones = []
    for z in (data.get("zones") or [])[:content_budget.get("maxZones", 5)]:
        bounds_raw = z.get("bounds") or {}
        zones.append(_force_review({
            "id":          _clean_id(z.get("id")),
            "name":        _clean_str(z.get("name"), 80),
            "description": _clean_str(z.get("description"), 400),
            "biomeType":   _clean_str(z.get("biomeType"), 40) or "campus",
            "bounds": {
                "minX": float(bounds_raw.get("minX", -30)),
                "maxX": float(bounds_raw.get("maxX",  30)),
                "minZ": float(bounds_raw.get("minZ", -30)),
                "maxZ": float(bounds_raw.get("maxZ",  30)),
            },
            "spawnPoint": _clean_pos(z.get("spawnPoint")),
            "ambientTheme": _clean_str(z.get("ambientTheme"), 40) or None,
        }))

    BUILDING_TYPES = {"school_building","shrine","shop","warehouse","outdoor_structure","generic"}
    buildings = []
    for b in (data.get("buildings") or [])[:content_budget.get("maxBuildings", 20)]:
        bt = _clean_str(b.get("buildingType"), 40)
        size_raw = b.get("size") or [6, 4, 6]
        try:
            size = [float(size_raw[0]), float(size_raw[1]), float(size_raw[2])]
        except Exception:
            size = [6.0, 4.0, 6.0]
        buildings.append(_force_review({
            "id":           _clean_id(b.get("id")),
            "zoneId":       _clean_id(b.get("zoneId")),
            "label":        _clean_str(b.get("label"), 80),
            "position":     _clean_pos(b.get("position")),
            "size":         size,
            "buildingType": bt if bt in BUILDING_TYPES else "generic",
            "enterable":    bool(b.get("enterable", False)),
        }))

    ROOM_TYPES = {"classroom","hallway","storage","shrine_inner","office","lab","rooftop","generic"}
    rooms = []
    for r in (data.get("rooms") or [])[:content_budget.get("maxRooms", 40)]:
        rt = _clean_str(r.get("roomType"), 40)
        size_raw = r.get("size") or [4, 3, 4]
        try:
            size = [float(size_raw[0]), float(size_raw[1]), float(size_raw[2])]
        except Exception:
            size = [4.0, 3.0, 4.0]
        rooms.append(_force_review({
            "id":         _clean_id(r.get("id")),
            "buildingId": _clean_id(r.get("buildingId")),
            "label":      _clean_str(r.get("label"), 80),
            "roomType":   rt if rt in ROOM_TYPES else "generic",
            "size":       size,
        }))

    decorations = []
    for d in (data.get("decorations") or [])[:content_budget.get("maxDecorations", 100)]:
        decorations.append(_force_review({
            "id":         _clean_id(d.get("id")),
            "zoneId":     _clean_id(d.get("zoneId")),
            "label":      _clean_str(d.get("label"), 80),
            "position":   _clean_pos(d.get("position")),
            "propType":   _clean_str(d.get("propType"), 60) or "generic_prop",
            "interactable": bool(d.get("interactable", False)),
        }))

    npcs = []
    for n in (data.get("npcs") or [])[:content_budget.get("maxNPCs", 20)]:
        npcs.append(_force_review({
            "id":           _clean_id(n.get("id")),
            "zoneId":       _clean_id(n.get("zoneId")),
            "name":         _clean_str(n.get("name"), 80),
            "role":         _clean_str(n.get("role"), 60) or "wanderer",
            "position":     _clean_pos(n.get("position")),
            "dialogueHint": _clean_str(n.get("dialogueHint"), 300) or None,
            "modelStatus":  "placeholder",
            "llmGenerated": True,
        }))

    TRIGGER_TYPES = {"proximity","exploration","quest_state","time_of_day"}
    yokai_spawns = []
    for s in (data.get("yokaiSpawns") or [])[:content_budget.get("maxYokaiSpawns", 30)]:
        try:
            weight = max(0.0, min(1.0, float(s.get("spawnWeight", 0.3))))
        except (TypeError, ValueError):
            weight = 0.3
        trigger = _clean_str(s.get("triggerType"), 40)
        yokai_spawns.append(_force_review({
            "id":                 _clean_id(s.get("id")),
            "zoneId":             _clean_id(s.get("zoneId")),
            "yokaiNameHint":      _clean_str(s.get("yokaiNameHint"), 100) or "Unknown Yokai",
            "isLLMCreated":       True,
            "verificationStatus": "Speculative",
            "spawnWeight":        weight,
            "triggerType":        trigger if trigger in TRIGGER_TYPES else "proximity",
            "requiredTimeOfDay":  _clean_str(s.get("requiredTimeOfDay"), 20) or None,
            "llmGenerated":       True,
        }))

    exp_points = []
    for e in (data.get("explorationPoints") or [])[:content_budget.get("maxExplorationPoints", 20)]:
        exp_points.append(_force_review({
            "id":       _clean_id(e.get("id")),
            "zoneId":   _clean_id(e.get("zoneId")),
            "label":    _clean_str(e.get("label"), 80),
            "position": _clean_pos(e.get("position")),
            "hint":     _clean_str(e.get("hint"), 200) or None,
            "rewardType": _clean_str(e.get("rewardType"), 40) or None,
        }))

    TRIGGER_KINDS = {"zoneEnter","explorationPoint","proximity","time_change"}
    events = []
    for ev in (data.get("randomEventTriggers") or [])[:content_budget.get("maxRandomEvents", 15)]:
        try:
            prob = max(0.0, min(1.0, float(ev.get("probability", 0.2))))
        except (TypeError, ValueError):
            prob = 0.2
        tk = _clean_str(ev.get("triggerKind"), 40)
        events.append(_force_review({
            "id":          _clean_id(ev.get("id")),
            "zoneId":      _clean_id(ev.get("zoneId")),
            "title":       _clean_str(ev.get("title"), 80),
            "description": _clean_str(ev.get("description"), 400),
            "eventType":   _clean_str(ev.get("eventType"), 60) or "atmospheric",
            "triggerKind": tk if tk in TRIGGER_KINDS else "zoneEnter",
            "probability": prob,
            "onceOnly":    bool(ev.get("onceOnly", False)),
        }))

    OBJECTIVE_TYPES = {
        "talkToNPC","collectItem","visitArea","inspectObject",
        "discoverYokai","recruitYokai","defeatYokai",
        "completeDispatchTask","unlockDoor","triggerEvent",
    }
    QUEST_CATS = {"main","side","friendship","dispatch","boss","exploration","daily"}
    quest_drafts = []
    for q in (data.get("questDrafts") or [])[:content_budget.get("maxQuests", 10)]:
        objectives = []
        for obj in (q.get("objectives") or [])[:6]:
            obj_type = _clean_str(obj.get("type"), 40)
            if obj_type in OBJECTIVE_TYPES:
                objectives.append({
                    "type":        obj_type,
                    "description": _clean_str(obj.get("description"), 200),
                    "targetId":    _clean_str(obj.get("targetId"), 80) or None,
                })
        cat = _clean_str(q.get("category"), 40)
        quest_drafts.append(_force_review({
            "id":             _clean_id(q.get("id")),
            "title":          _clean_str(q.get("title"), 120),
            "description":    _clean_str(q.get("description"), 600),
            "category":       cat if cat in QUEST_CATS else "side",
            "startingNPCId":  _clean_str(q.get("startingNPCId"), 80) or None,
            "objectives":     objectives,
            "rewards":        [_clean_str(r, 100) for r in (q.get("rewards") or [])[:5]],
        }))

    travel_gates = []
    for g in (data.get("travelGates") or [])[:content_budget.get("maxTravelGates", 10)]:
        travel_gates.append(_force_review({
            "id":                  _clean_id(g.get("id")),
            "fromZoneId":          _clean_id(g.get("fromZoneId")),
            "toZoneId":            _clean_id(g.get("toZoneId")),
            "position":            _clean_pos(g.get("position")),
            "label":               _clean_str(g.get("label"), 80),
            "unlockConditionHint": _clean_str(g.get("unlockConditionHint"), 200) or None,
        }))

    pack = {
        "kind":             "worldPack",
        "id":               _clean_id(data.get("id")) or "pack_generated",
        "title":            _clean_str(data.get("title"), 120) or "Generated Zone",
        "description":      _clean_str(data.get("description"), 600),
        "theme":            _clean_str(data.get("theme"), 60) or "unknown",
        "biomeType":        _clean_str(data.get("biomeType"), 40) or "campus",
        "recommendedLevel": max(1, min(50, int(data.get("recommendedLevel", 5)))),
        "contentStatus":    "draft",
        "metadata":         metadata,
        "contentBudget":    content_budget,
        "zones":            zones,
        "terrainPatches":   [],
        "buildings":        buildings,
        "rooms":            rooms,
        "decorations":      decorations,
        "npcs":             npcs,
        "yokaiSpawns":      yokai_spawns,
        "explorationPoints": exp_points,
        "randomEventTriggers": events,
        "questDrafts":      quest_drafts,
        "bossDrafts":       [],
        "travelGates":      travel_gates,
        "mapMarkers":       [],
        "validationReport": None,
    }
    return pack


_OBJECTIVE_TYPES = {
    "talkToNPC", "collectItem", "visitArea", "inspectObject", "discoverYokai",
    "recruitYokai", "defeatYokai", "completeDispatchTask", "unlockDoor", "triggerEvent",
}
_QUEST_CATS = {"main", "side", "friendship", "dispatch", "boss", "exploration", "daily"}
_TRIGGER_TYPES = {"proximity", "exploration", "quest_state", "time_of_day"}
_TRIGGER_KINDS = {"zoneEnter", "explorationPoint", "proximity", "time_change"}


def _clean_shared_entities(data: dict, budget: dict) -> dict:
    """Clean the per-entity arrays shared by indoor/outdoor drafts."""
    decorations = [force_review({
        "id": clean_id(d.get("id")),
        "zoneId": clean_id(d.get("zoneId")),
        "label": clean_str(d.get("label"), 80),
        "position": clean_pos(d.get("position")),
        "propType": clean_str(d.get("propType"), 60) or "generic_prop",
        "interactable": bool(d.get("interactable", False)),
    }) for d in (data.get("decorations") or [])[:budget.get("maxDecorations", 80)]]

    npcs = [force_review({
        "id": clean_id(n.get("id")),
        "zoneId": clean_id(n.get("zoneId")),
        "name": clean_str(n.get("name"), 80),
        "role": clean_str(n.get("role"), 60) or "wanderer",
        "position": clean_pos(n.get("position")),
        "dialogueHint": clean_str(n.get("dialogueHint"), 300) or None,
        "modelStatus": "placeholder",
        "llmGenerated": True,
    }) for n in (data.get("npcs") or [])[:budget.get("maxNPCs", 20)]]

    yokai_spawns = []
    for s in (data.get("yokaiSpawns") or [])[:budget.get("maxYokaiSpawns", 30)]:
        try:
            weight = max(0.0, min(1.0, float(s.get("spawnWeight", 0.3))))
        except (TypeError, ValueError):
            weight = 0.3
        trig = clean_str(s.get("triggerType"), 40)
        spawn = force_review({
            "id": clean_id(s.get("id")),
            "zoneId": clean_id(s.get("zoneId")),
            "yokaiNameHint": clean_str(s.get("yokaiNameHint"), 100) or "Unknown Yokai",
            "isLLMCreated": True,
            "verificationStatus": "Speculative",
            "spawnWeight": weight,
            "triggerType": trig if trig in _TRIGGER_TYPES else "proximity",
            "requiredTimeOfDay": clean_str(s.get("requiredTimeOfDay"), 20) or None,
            "llmGenerated": True,
        })
        if isinstance(s.get("position"), list):
            spawn["position"] = clean_pos(s.get("position"))
        yokai_spawns.append(spawn)

    exp_points = [force_review({
        "id": clean_id(e.get("id")),
        "zoneId": clean_id(e.get("zoneId")),
        "label": clean_str(e.get("label"), 80),
        "position": clean_pos(e.get("position")),
        "hint": clean_str(e.get("hint"), 200) or None,
        "rewardType": clean_str(e.get("rewardType"), 40) or None,
    }) for e in (data.get("explorationPoints") or [])[:budget.get("maxExplorationPoints", 20)]]

    quest_drafts = []
    for q in (data.get("questDrafts") or [])[:budget.get("maxQuests", 8)]:
        objectives = []
        for obj in (q.get("objectives") or [])[:6]:
            ot = clean_str(obj.get("type"), 40)
            if ot in _OBJECTIVE_TYPES:
                objectives.append({
                    "type": ot,
                    "description": clean_str(obj.get("description"), 200),
                    "targetId": clean_str(obj.get("targetId"), 80) or None,
                })
        cat = clean_str(q.get("category"), 40)
        quest_drafts.append(force_review({
            "id": clean_id(q.get("id")),
            "title": clean_str(q.get("title"), 120),
            "description": clean_str(q.get("description"), 600),
            "category": cat if cat in _QUEST_CATS else "side",
            "startingNPCId": clean_str(q.get("startingNPCId"), 80) or None,
            "objectives": objectives,
            "rewards": [clean_str(r, 100) for r in (q.get("rewards") or [])[:5]],
        }))

    travel_gates = [force_review({
        "id": clean_id(g.get("id")),
        "fromZoneId": clean_id(g.get("fromZoneId")),
        "toZoneId": clean_id(g.get("toZoneId")),
        "position": clean_pos(g.get("position")),
        "label": clean_str(g.get("label"), 80),
        "unlockConditionHint": clean_str(g.get("unlockConditionHint"), 200) or None,
    }) for g in (data.get("travelGates") or [])[:budget.get("maxTravelGates", 6)]]

    return {
        "decorations": decorations, "npcs": npcs, "yokaiSpawns": yokai_spawns,
        "explorationPoints": exp_points, "questDrafts": quest_drafts, "travelGates": travel_gates,
    }


def validate_indoor_level(raw: str, metadata: dict, budget: dict) -> dict:
    """Parse LLM indoor level JSON → cleaned IndoorLevelDraft-shaped dict."""
    data = _extract_json(raw)

    floors = [force_review({
        "id": clean_id(f.get("id")),
        "index": int(f.get("index", i)),
        "elevation": float(f.get("elevation", i * 5)),
        "bounds": {
            "minX": float((f.get("bounds") or {}).get("minX", -20)),
            "maxX": float((f.get("bounds") or {}).get("maxX", 20)),
            "minZ": float((f.get("bounds") or {}).get("minZ", -20)),
            "maxZ": float((f.get("bounds") or {}).get("maxZ", 20)),
        },
        "label": clean_str(f.get("label"), 80) or f"Floor {i}",
    }) for i, f in enumerate((data.get("floors") or [])[:budget.get("maxFloors", 6)])]

    openings = [force_review({
        "id": clean_id(o.get("id")),
        "floorId": clean_id(o.get("floorId")),
        "rect": clean_rect(o.get("rect")),
        "label": clean_str(o.get("label"), 80) or "Opening",
    }) for o in (data.get("floorOpenings") or [])[:40]]

    stairwells = []
    for s in (data.get("stairwells") or [])[:40]:
        fp = s.get("footprint") or [4, 4]
        try:
            footprint = [float(fp[0]), float(fp[1])]
        except Exception:
            footprint = [4.0, 4.0]
        stairwells.append(force_review({
            "id": clean_id(s.get("id")),
            "fromFloorId": clean_id(s.get("fromFloorId")),
            "toFloorId": clean_id(s.get("toFloorId")),
            "position": clean_pos(s.get("position")),
            "footprint": footprint,
            "label": clean_str(s.get("label"), 80) or "Stairwell",
        }))

    ROOM_TYPES = {"classroom", "office", "lab", "storage", "lobby", "hall", "gate", "generic"}
    rooms = []
    for r in (data.get("rooms") or [])[:budget.get("maxRooms", 40)]:
        rect = clean_rect(r.get("rect"))
        rect["w"] = max(6.0, rect["w"])  # enforce min room size
        rect["d"] = max(6.0, rect["d"])
        rt = clean_str(r.get("roomType"), 40)
        rooms.append(force_review({
            "id": clean_id(r.get("id")),
            "floorId": clean_id(r.get("floorId")),
            "label": clean_str(r.get("label"), 80) or "Room",
            "roomType": rt if rt in ROOM_TYPES else "generic",
            "rect": rect,
            "connections": [clean_id(c) for c in (r.get("connections") or [])[:8]],
        }))

    hallways = [force_review({
        "id": clean_id(h.get("id")),
        "floorId": clean_id(h.get("floorId")),
        "label": clean_str(h.get("label"), 80) or "Hallway",
        "rect": clean_rect(h.get("rect")),
        "width": max(6.0, float(h.get("width", 6) or 6)),  # enforce min hallway width
        "connections": [clean_id(c) for c in (h.get("connections") or [])[:8]],
    }) for h in (data.get("hallways") or [])[:budget.get("maxHallways", 20)]]

    locked_doors = [force_review({
        "id": clean_id(d.get("id")),
        "floorId": clean_id(d.get("floorId")),
        "position": clean_pos(d.get("position")),
        "label": clean_str(d.get("label"), 80) or "Locked Door",
        "unlockHint": clean_str(d.get("unlockHint"), 200) or None,
    }) for d in (data.get("lockedDoors") or [])[:20]]

    events = []
    for ev in (data.get("randomEvents") or [])[:budget.get("maxRandomEvents", 12)]:
        try:
            prob = max(0.0, min(1.0, float(ev.get("probability", 0.2))))
        except (TypeError, ValueError):
            prob = 0.2
        tk = clean_str(ev.get("triggerKind"), 40)
        events.append(force_review({
            "id": clean_id(ev.get("id")),
            "zoneId": clean_id(ev.get("zoneId")),
            "title": clean_str(ev.get("title"), 80),
            "description": clean_str(ev.get("description"), 400),
            "eventType": clean_str(ev.get("eventType"), 60) or "atmospheric",
            "triggerKind": tk if tk in _TRIGGER_KINDS else "zoneEnter",
            "probability": prob,
            "onceOnly": bool(ev.get("onceOnly", False)),
        }))

    shared = _clean_shared_entities(data, budget)

    bg = data.get("bossGate")
    boss_gate = None
    if isinstance(bg, dict):
        boss_gate = force_review({
            "id": clean_id(bg.get("id")),
            "floorId": clean_id(bg.get("floorId")),
            "position": clean_pos(bg.get("position")),
            "label": clean_str(bg.get("label"), 80) or "Boss Gate",
        })

    return {
        "kind": "indoor",
        "id": clean_id(data.get("id")) or "indoor_generated",
        "title": clean_str(data.get("title"), 120) or "Generated Indoor Level",
        "description": clean_str(data.get("description"), 600),
        "buildingTheme": clean_str(data.get("buildingTheme"), 60) or "generic",
        "biomeType": clean_str(data.get("biomeType"), 40) or "campus",
        "recommendedLevel": max(1, min(50, int(data.get("recommendedLevel", 5)))),
        "contentStatus": "draft",
        "metadata": metadata,
        "contentBudget": budget,
        "floors": floors,
        "floorOpenings": openings,
        "stairwells": stairwells,
        "rooms": rooms,
        "hallways": hallways,
        "decorations": shared["decorations"],
        "lockedDoors": locked_doors,
        "explorationPoints": shared["explorationPoints"],
        "npcs": shared["npcs"],
        "yokaiSpawns": shared["yokaiSpawns"],
        "randomEvents": events,
        "questDrafts": shared["questDrafts"],
        "travelGates": shared["travelGates"],
        "bossGate": boss_gate,
        "validationReport": None,
    }


def validate_outdoor_region(raw: str, metadata: dict, budget: dict) -> dict:
    """Parse LLM outdoor region JSON → cleaned OutdoorRegionDraft-shaped dict."""
    data = _extract_json(raw)

    def _size2(val, default):
        v = val or default
        try:
            return [float(v[0]), float(v[1])]
        except Exception:
            return [float(default[0]), float(default[1])]

    zones = [force_review({
        "id": clean_id(z.get("id")),
        "name": clean_str(z.get("name"), 80),
        "description": clean_str(z.get("description"), 400),
        "biomeType": clean_str(z.get("biomeType"), 40) or "forest",
        "bounds": {
            "minX": float((z.get("bounds") or {}).get("minX", -40)),
            "maxX": float((z.get("bounds") or {}).get("maxX", 40)),
            "minZ": float((z.get("bounds") or {}).get("minZ", -40)),
            "maxZ": float((z.get("bounds") or {}).get("maxZ", 40)),
        },
        "spawnPoint": clean_pos(z.get("spawnPoint")),
        "ambientTheme": clean_str(z.get("ambientTheme"), 40) or None,
    }) for z in (data.get("zones") or [])[:budget.get("maxZones", 3)]]

    TERRAIN_TYPES = {"ground", "water", "elevated", "cliff", "path"}
    terrain = []
    for t in (data.get("terrainPatches") or [])[:budget.get("maxTerrainPatches", 40)]:
        tt = clean_str(t.get("terrainType"), 20)
        terrain.append(force_review({
            "id": clean_id(t.get("id")),
            "zoneId": clean_id(t.get("zoneId")),
            "terrainType": tt if tt in TERRAIN_TYPES else "ground",
            "position": clean_pos(t.get("position")),
            "size": _size2(t.get("size"), [10, 10]),
            "material": clean_str(t.get("material"), 40) or None,
        }))

    elevation = [force_review({
        "id": clean_id(e.get("id")),
        "zoneId": clean_id(e.get("zoneId")),
        "position": clean_pos(e.get("position")),
        "size": _size2(e.get("size"), [10, 10]),
        "height": float(e.get("height", 4) or 4),
        "label": clean_str(e.get("label"), 80) or "Rise",
    }) for e in (data.get("elevationAreas") or [])[:budget.get("maxElevationAreas", 20)]]

    def _road_list(key, cap):
        out = []
        for r in (data.get(key) or [])[:cap]:
            pts = []
            for p in (r.get("points") or [])[:24]:
                try:
                    pts.append([float(p[0]), float(p[1])])
                except Exception:
                    pass
            out.append(force_review({
                "id": clean_id(r.get("id")),
                "zoneId": clean_id(r.get("zoneId")),
                "points": pts,
                "width": float(r.get("width", 4) or 4),
                "label": clean_str(r.get("label"), 80) or key[:-1],
            }))
        return out

    roads = _road_list("roads", budget.get("maxRoads", 20))
    paths = _road_list("paths", budget.get("maxPaths", 20))

    water = [force_review({
        "id": clean_id(w.get("id")),
        "zoneId": clean_id(w.get("zoneId")),
        "position": clean_pos(w.get("position")),
        "size": _size2(w.get("size"), [12, 12]),
        "label": clean_str(w.get("label"), 80) or "Water",
    }) for w in (data.get("waterAreas") or [])[:budget.get("maxWaterAreas", 12)]]

    bridges = []
    for b in (data.get("bridges") or [])[:budget.get("maxBridges", 10)]:
        sz = b.get("size") or [3, 1, 8]
        try:
            size = [float(sz[0]), float(sz[1]), float(sz[2])]
        except Exception:
            size = [3.0, 1.0, 8.0]
        bridges.append(force_review({
            "id": clean_id(b.get("id")),
            "zoneId": clean_id(b.get("zoneId")),
            "position": clean_pos(b.get("position")),
            "size": size,
            "label": clean_str(b.get("label"), 80) or "Bridge",
        }))

    LANDMARK_TYPES = {"tower", "statue", "gate", "ruin", "shrine", "peak", "lighthouse", "generic"}
    landmarks = []
    for lm in (data.get("landmarks") or [])[:budget.get("maxLandmarks", 15)]:
        lt = clean_str(lm.get("landmarkType"), 30)
        landmarks.append(force_review({
            "id": clean_id(lm.get("id")),
            "zoneId": clean_id(lm.get("zoneId")),
            "label": clean_str(lm.get("label"), 80) or "Landmark",
            "position": clean_pos(lm.get("position")),
            "landmarkType": lt if lt in LANDMARK_TYPES else "generic",
        }))

    events = []
    for ev in (data.get("randomEventTriggers") or [])[:budget.get("maxRandomEvents", 15)]:
        try:
            prob = max(0.0, min(1.0, float(ev.get("probability", 0.2))))
        except (TypeError, ValueError):
            prob = 0.2
        tk = clean_str(ev.get("triggerKind"), 40)
        ev_clean = force_review({
            "id": clean_id(ev.get("id")),
            "zoneId": clean_id(ev.get("zoneId")),
            "title": clean_str(ev.get("title"), 80),
            "description": clean_str(ev.get("description"), 400),
            "eventType": clean_str(ev.get("eventType"), 60) or "atmospheric",
            "triggerKind": tk if tk in _TRIGGER_KINDS else "zoneEnter",
            "probability": prob,
            "onceOnly": bool(ev.get("onceOnly", False)),
        })
        if isinstance(ev.get("position"), list):
            ev_clean["position"] = clean_pos(ev.get("position"))
        events.append(ev_clean)

    map_markers = [force_review({
        "id": clean_id(m.get("id")),
        "zoneId": clean_id(m.get("zoneId")),
        "label": clean_str(m.get("label"), 80),
        "mapPosition": {
            "x": float((m.get("mapPosition") or {}).get("x", 0)),
            "y": float((m.get("mapPosition") or {}).get("y", 0)),
        },
        "markerType": clean_str(m.get("markerType"), 30) or "point_of_interest",
    }) for m in (data.get("mapMarkers") or [])[:20]]

    shared = _clean_shared_entities(data, budget)

    return {
        "kind": "outdoor",
        "id": clean_id(data.get("id")) or "outdoor_generated",
        "title": clean_str(data.get("title"), 120) or "Generated Outdoor Region",
        "description": clean_str(data.get("description"), 600),
        "theme": clean_str(data.get("theme"), 60) or "wilds",
        "biomeType": clean_str(data.get("biomeType"), 40) or "forest",
        "recommendedLevel": max(1, min(50, int(data.get("recommendedLevel", 5)))),
        "contentStatus": "draft",
        "metadata": metadata,
        "contentBudget": budget,
        "zones": zones,
        "terrainPatches": terrain,
        "elevationAreas": elevation,
        "roads": roads,
        "paths": paths,
        "waterAreas": water,
        "bridges": bridges,
        "landmarks": landmarks,
        "decorations": shared["decorations"],
        "npcs": shared["npcs"],
        "yokaiSpawns": shared["yokaiSpawns"],
        "randomEventTriggers": events,
        "explorationPoints": shared["explorationPoints"],
        "travelGates": shared["travelGates"],
        "mapMarkers": map_markers,
        "bossGates": [],
        "validationReport": None,
    }


def validate_campaign_plan(raw: str) -> dict:
    """Parse LLM campaign-director JSON → cleaned CampaignPlanDraft-shaped dict (suggest only)."""
    data = _extract_json(raw)

    ctype = clean_str(data.get("nextRecommendedContentType"), 20)
    if ctype not in {"worldPack", "indoor", "outdoor"}:
        ctype = "worldPack"

    lr = data.get("suggestedLevelRange") or {}
    def _lvl(v, default):
        try:
            return max(1, min(50, int(v)))
        except (TypeError, ValueError):
            return default
    lmin = _lvl(lr.get("min"), 1)
    lmax = _lvl(lr.get("max"), max(lmin, 5))
    if lmax < lmin:
        lmax = lmin

    budget_raw = data.get("contentBudgetRecommendation") or {}
    budget: dict[str, int] = {}
    if isinstance(budget_raw, dict):
        for k, v in list(budget_raw.items())[:12]:
            try:
                budget[clean_str(k, 40)] = max(0, min(200, int(v)))
            except (TypeError, ValueError):
                continue

    def _str_list(key, cap, item_cap):
        raw_list = data.get(key, [])
        if not isinstance(raw_list, list):
            return []
        return [clean_str(x, item_cap) for x in raw_list[:cap] if clean_str(x, item_cap)]

    return {
        "nextRecommendedContentType": ctype,
        "reason": clean_str(data.get("reason"), 400),
        "suggestedBiome": clean_str(data.get("suggestedBiome"), 40) or "campus",
        "suggestedLevelRange": {"min": lmin, "max": lmax},
        "suggestedQuestTheme": clean_str(data.get("suggestedQuestTheme"), 120),
        "suggestedYokaiRoles": _str_list("suggestedYokaiRoles", 8, 40),
        "suggestedBossType": clean_str(data.get("suggestedBossType"), 120),
        "suggestedWorldPackPrompt": clean_str(data.get("suggestedWorldPackPrompt"), 800),
        "contentBudgetRecommendation": budget,
        "risks": _str_list("risks", 8, 160),
        "needsReview": True,
    }


_TRIBES = {"Brave", "Tough", "Mysterious", "Charming", "Heartful", "Shady", "Eerie", "Slippery", "Enma"}
_RANKS = {"E", "D", "C", "B", "A", "S"}
_ROLES = {"attacker", "tank", "healer", "buffer", "debuffer", "controller", "explorer",
          "scout", "collector", "guardian", "bossKiller", "support", "questSpecialist"}
_RARITIES = {"common", "uncommon", "rare", "epic", "legendary", "mythic", "hidden"}
_STAT_RANGES = {
    "hp": (20, 300), "attack": (5, 60), "defense": (2, 40), "spirit": (2, 40),
    "speed": (2, 40), "luck": (0, 30), "friendshipPower": (0, 30),
    "explorationPower": (0, 30), "bossPower": (0, 30), "supportPower": (0, 30),
}


def validate_yokai_design(raw: str, allowed: dict, level: int) -> dict:
    """Parse an LLM yokai design → cleaned GeneratedYokaiDesign dict. Ids are restricted
    to the allowed lists so the design always references valid skills/profiles/models."""
    data = _extract_json(raw)

    def pick(val, allowed_set, fallback):
        v = clean_str(val, 60)
        return v if v in allowed_set else fallback

    def pick_list(vals, allowed_set, cap):
        out = [clean_str(v, 60) for v in (vals or []) if clean_str(v, 60) in allowed_set]
        return out[:cap]

    skills = set(allowed.get("skills", []))
    passives = set(allowed.get("passives", []))
    growth = set(allowed.get("growth", []))
    friendship = set(allowed.get("friendship", []))
    dispatch = set(allowed.get("dispatch", []))
    models = set(allowed.get("models", []))

    stats_raw = data.get("baseStats") or {}
    base_stats = {}
    for key, (lo, hi) in _STAT_RANGES.items():
        try:
            base_stats[key] = max(lo, min(hi, int(stats_raw.get(key, lo))))
        except (TypeError, ValueError):
            base_stats[key] = lo

    tribe = clean_str(data.get("tribe"), 20)
    rank = clean_str(data.get("rank"), 4)
    rarity = clean_str(data.get("rarityTier"), 20)
    roles = [r for r in (clean_str(x, 30) for x in (data.get("roles") or [])) if r in _ROLES]
    behavior = clean_str(data.get("behavior"), 20)
    name = clean_str(data.get("name"), 60) or "Mystery Yokai"
    codex = data.get("codex") or {}

    skill_ids = pick_list(data.get("skillIds"), skills, 4)
    if not skill_ids:
        skill_ids = [next(iter(skills))] if skills else ["skill_strike"]

    return {
        "id": clean_id(data.get("id")) or "genyokai_unknown",
        "name": name,
        "tribe": tribe if tribe in _TRIBES else "Mysterious",
        "rank": rank if rank in _RANKS else "D",
        "roles": roles or ["attacker"],
        "rarityTier": rarity if rarity in _RARITIES else "common",
        "biomeTags": [clean_str(b, 30) for b in (data.get("biomeTags") or [])[:5] if clean_str(b, 30)],
        "personalityTags": [clean_str(t, 30) for t in (data.get("personalityTags") or [])[:5] if clean_str(t, 30)],
        "baseStats": base_stats,
        "growthProfileId": pick(data.get("growthProfileId"), growth, "growth_balanced"),
        "skillIds": skill_ids,
        "passiveAbilityIds": pick_list(data.get("passiveAbilityIds"), passives, 2),
        "friendshipProfileId": pick(data.get("friendshipProfileId"), friendship, "friendship_normal"),
        "dispatchProfileId": pick(data.get("dispatchProfileId"), dispatch, "dispatch_none"),
        "modelAssetId": pick(data.get("modelAssetId"), models, next(iter(models)) if models else "cat_warrior"),
        "behavior": behavior if behavior in {"friendly", "hostile"} else "hostile",
        "recommendedLevel": max(1, min(50, int(level))),
        "codex": {
            "shortDescription": clean_str(codex.get("shortDescription"), 300) or f"A {tribe or 'mysterious'} campus yokai.",
            "discoveryHint": clean_str(codex.get("discoveryHint"), 200) or "Found while exploring generated areas.",
            "habitatTags": [clean_str(h, 30) for h in (codex.get("habitatTags") or [])[:5] if clean_str(h, 30)],
        },
        "verificationStatus": "Speculative",
        "isLLMCreated": True,
        "needsReview": True,
    }


def validate_dispatch_report_v47(raw: str) -> dict:
    data = _extract_json(raw)

    def _s(key: str, cap: int) -> str:
        return str(data.get(key, ""))[:cap].strip()

    short = _s("shortSummary", 120)
    if not short:
        raise ValueError("Empty shortSummary in LLM response")

    comments_raw = data.get("yokaiCommentLines", [])
    comments: list[str] = (
        [str(c)[:160].strip() for c in comments_raw[:3] if str(c).strip()]
        if isinstance(comments_raw, list)
        else []
    )

    return {
        "shortSummary":      short,
        "fullReport":        _s("fullReport",  400),
        "yokaiCommentLines": comments,
        "clueText":          _s("clueText",    200),
    }
