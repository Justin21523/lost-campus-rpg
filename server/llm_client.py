import time
import httpx
from typing import Any

import config

_MOCK_FALLBACK = (
    "The old fountain hasn't flowed in years, but I swear I heard it last night. "
    "If you find anything strange near it, come tell me right away."
)

_MOCK_EVENT_NARRATIONS = [
    {
        "narration": "You pause mid-step as the air thickens — a shimmer dances near the fountain, too deliberate to be wind. Your Yokai Watch hums softly in response.",
        "shortToastText": "Something stirs nearby…",
        "eventLogText": "[Campus] A deliberate shimmer near the fountain. Your Watch reacted.",
        "suggestedFollowUpHint": "Hold still and check your Yokai Watch near the fountain.",
    },
    {
        "narration": "A scrap of paper flutters from a locker as you pass, spinning to the floor. The handwriting is careful, urgent — and addressed to no one in particular.",
        "shortToastText": "A mysterious note appears.",
        "eventLogText": "[Hallway] A note falls from a locker. Who left this here?",
        "suggestedFollowUpHint": "Check the notice board at the end of the corridor.",
    },
    {
        "narration": "The vending machine at the corner buzzes twice and goes quiet. When you glance over, one of the buttons is blinking in a pattern that looks almost intentional.",
        "shortToastText": "The vending machine acts strange.",
        "eventLogText": "[Entrance] A vending machine blinks in an odd pattern.",
        "suggestedFollowUpHint": "Press the blinking button and see what happens.",
    },
]

_MOCK_QUEST_DRAFTS = [
    {
        "title": "The Restless Shelf",
        "description": "Books keep toppling off the library shelves long after closing time. Investigate whether a Yokai is behind the disturbance.",
        "category": "exploration",
        "startingNPCId": "npc_researcher_mina",
        "recommendedAreaId": "area_old_library",
        "objectives": [
            {"type": "visitArea",     "description": "Go to the old library after school hours.", "targetId": "area_old_library", "targetCount": None},
            {"type": "inspectObject", "description": "Examine the fallen books near shelf C-4.",  "targetId": None,               "targetCount": None},
            {"type": "discoverYokai", "description": "Find the Yokai causing the disturbance.",   "targetId": None,               "targetCount": 1},
        ],
        "rewards": ["Small EXP reward", "Librarian's gratitude"],
        "relatedYokaiIds": [],
        "estimatedDifficulty": "easy",
        "requiredPlayerLevel": 1,
        "tags": ["mystery", "library", "night"],
        "proposedNewContent": [],
    },
    {
        "title": "Courtyard Lunch Thief",
        "description": "Students have been losing lunches near the central fountain. A mischievous Yokai seems to be the culprit.",
        "category": "side",
        "startingNPCId": None,
        "recommendedAreaId": "area_central_courtyard",
        "objectives": [
            {"type": "visitArea",    "description": "Visit the central courtyard at lunch break.", "targetId": "area_central_courtyard", "targetCount": None},
            {"type": "recruitYokai", "description": "Befriend the Shady-Tribe Yokai responsible.",  "targetId": None,                     "targetCount": 1},
        ],
        "rewards": ["Friendship boost"],
        "relatedYokaiIds": [],
        "estimatedDifficulty": "easy",
        "requiredPlayerLevel": 1,
        "tags": ["comedy", "courtyard", "friendship"],
        "proposedNewContent": [],
    },
]

_MOCK_LINES = [
    "I've been cataloguing strange disturbances near the old library. The Eerie-Tribe ones always show up when it rains.",
    "You look like someone who can actually see them. Am I right? There's one sitting on that bench right now.",
    "The cafeteria food tastes different lately. I think a Charming-Tribe yokai is messing with the recipes again.",
    "If your Yokai Watch is buzzing near the gymnasium, it means a Tough-Tribe one has claimed the equipment room.",
    "Be careful around the rooftop garden after dark. Mysterious-Tribe yokai are drawn to starlight up there.",
    "I saw something shimmer near the courtyard fountain — too quick to follow. Your watch would know better than I do.",
]


async def chat_completion(
    messages: list[dict[str, str]],
    max_tokens: int | None = None,
    temperature: float | None = None,
) -> str:
    """Call the llama.cpp OpenAI-compatible endpoint and return the assistant text.

    If LLM_MOCK_MODE is enabled, returns a canned response without hitting the network.
    """
    if config.LLM_MOCK_MODE:
        system_msg = next((m["content"] for m in messages if m["role"] == "system"), "")
        if "quest designer" in system_msg:
            return _build_mock_quest_response(messages)
        if "event narrator" in system_msg:
            return _build_mock_event_narration_response(messages)
        if "yokai codex writer" in system_msg:
            return _build_mock_yokai_codex_response(messages)
        if "dispatch reporter" in system_msg:
            return _build_mock_dispatch_report_response(messages)
        if "world content designer" in system_msg:
            return _build_mock_world_pack_response(messages)
        if "indoor level designer" in system_msg:
            return _build_mock_indoor_level_response(messages)
        if "outdoor region designer" in system_msg:
            return _build_mock_outdoor_region_response(messages)
        if "campaign director" in system_msg:
            return _build_mock_campaign_plan_response(messages)
        if "yokai designer" in system_msg:
            return _build_mock_yokai_design_response(messages)
        if "battle director" in system_msg:
            return _build_mock_battle_director_response(messages)
        if "activity director" in system_msg:
            return _build_mock_activity_director_response(messages)
        return _build_mock_response(messages)

    payload = {
        "model": config.LLM_MODEL_NAME,
        "messages": messages,
        "max_tokens": max_tokens or config.LLM_MAX_TOKENS,
        "temperature": temperature or config.LLM_TEMPERATURE,
        "stream": False,
    }
    try:
        async with httpx.AsyncClient(timeout=config.LLM_TIMEOUT_SECONDS) as client:
            resp = await client.post(
                f"{config.LLM_BASE_URL}/v1/chat/completions",
                json=payload,
            )
            resp.raise_for_status()
            data: Any = resp.json()
            return data["choices"][0]["message"]["content"].strip()
    except httpx.ConnectError:
        raise RuntimeError(
            f"Cannot reach llama.cpp server at {config.LLM_BASE_URL}. "
            "Is it running? Start it or set LLM_MOCK_MODE=true."
        )
    except httpx.TimeoutException:
        raise RuntimeError(
            f"llama.cpp server timed out after {config.LLM_TIMEOUT_SECONDS}s. "
            "Try raising LLM_TIMEOUT_SECONDS or lowering LLM_MAX_TOKENS."
        )
    except httpx.HTTPStatusError as exc:
        raise RuntimeError(
            f"llama.cpp returned HTTP {exc.response.status_code}: {exc.response.text[:200]}"
        )


async def check_health() -> tuple[bool, float | None, str | None]:
    """Returns (available, latency_ms, error_message).

    In mock mode, always reports available with 0 ms latency.
    """
    if config.LLM_MOCK_MODE:
        return True, 0.0, None

    try:
        start = time.monotonic()
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(f"{config.LLM_BASE_URL}/health")
        latency = (time.monotonic() - start) * 1000
        return resp.status_code == 200, latency, None
    except httpx.ConnectError:
        return False, None, f"Connection refused at {config.LLM_BASE_URL}"
    except httpx.TimeoutException:
        return False, None, "Health check timed out (5s)"
    except Exception as exc:
        return False, None, str(exc)


_MOCK_YOKAI_CODEX_ENTRIES = [
    {
        "shortDescription": "A mischievous spirit that hides small objects and giggles whenever someone searches for them.",
        "longDescription": "This Shady-Tribe trickster has haunted campus storage rooms for decades. It collects lost erasers and forgotten notes, arranging them in tiny sculptures no one ever sees. It means no real harm — it just loves the chaos of a good search.",
        "habitatHint": "Often spotted near lockers and the supply closet at the end of the east corridor.",
        "friendshipHint": "Leave a snack near a tidy pile of objects — if it moves by next morning, you've made a friend.",
        "dispatchHint": "Excels at investigation and retrieval tasks thanks to its endless curiosity.",
        "battleHint": "Moves quickly but has low defence; a single well-timed strike can end the fight fast.",
        "bossHint": "",
        "discoveryHint": "Look for stacks of objects arranged in neat columns during lunch break — that's its calling card.",
        "warningNotes": [],
    },
    {
        "shortDescription": "A gentle drifter that wanders the rooftop garden at dusk, trailing faint sparks of light.",
        "longDescription": "Locals call it the 'Lantern Walker.' It has no fixed territory, choosing instead to meander wherever the evening breeze takes it. Students who sit quietly on the roof sometimes catch sight of its warm glow just before the streetlights turn on.",
        "habitatHint": "Appears almost exclusively on the rooftop garden between sunset and full dark.",
        "friendshipHint": "Sit still and let it approach on its own — sudden movement will send it drifting away.",
        "dispatchHint": "Best suited for patrol and scouting missions in outdoor areas.",
        "battleHint": "Its glow can dazzle opponents; leading with a blinding attack is its preferred opener.",
        "bossHint": "",
        "discoveryHint": "Watch for a faint amber shimmer near the potted ferns as the campus lights flicker on.",
        "warningNotes": ["Rare encounter — patience required."],
    },
    {
        "shortDescription": "A stubborn guardian that claims a single bench and refuses to let anyone sit without answering a riddle.",
        "longDescription": "This Tough-Tribe yokai has appointed itself protector of the central courtyard's oldest bench. It poses rambling riddles about school life, accepting any sincere answer. Most students don't even realise they've been tested.",
        "habitatHint": "Permanently stationed at the weathered stone bench beside the fountain.",
        "friendshipHint": "Answer its riddle honestly — even a wrong answer given with conviction earns its respect.",
        "dispatchHint": "Reliable for guard and escort missions; never leaves its post unfinished.",
        "battleHint": "Slow but hits hard; keep your distance and wear it down with ranged or speed attacks.",
        "bossHint": "",
        "discoveryHint": "The bench near the fountain always seems occupied, even when no one is visibly sitting there.",
        "warningNotes": [],
    },
]


def _build_mock_yokai_codex_response(messages: list[dict[str, str]]) -> str:
    import json as _json
    import hashlib
    import re

    last_user = next(
        (m["content"] for m in reversed(messages) if m["role"] == "user"), ""
    )
    m = re.search(r"Yokai name:\s*(.+?)(?:\s*\(|$)", last_user)
    key_str = m.group(1).strip() if m else last_user[:40]
    idx = int(hashlib.md5(key_str.encode()).hexdigest(), 16) % len(_MOCK_YOKAI_CODEX_ENTRIES)
    return _json.dumps(_MOCK_YOKAI_CODEX_ENTRIES[idx])


_MOCK_DISPATCH_REPORTS = {
    "success": {
        "shortSummary": "The team returned with extra findings and cheerful spirits.",
        "fullReport": (
            "Your yokai wasted no time — they swept through the zone, gathered every clue in sight, "
            "and even scared off a rival spirit loitering near the east gate. "
            "They're back before the bell, tails wagging and pockets full."
        ),
        "yokaiCommentLines": [
            "Piece of cake! Though that shadow near the stairwell gave me a scare.",
            "Next time, let me carry the heavy stuff. I barely broke a sweat.",
        ],
        "clueText": "",
    },
    "failure": {
        "shortSummary": "The mission ran into trouble, but everyone made it back safely.",
        "fullReport": (
            "Conditions were tougher than expected. A territorial spirit blocked the main path "
            "and your team had to retreat before reaching the objective. "
            "Still, they kept each other safe — and learned something useful along the way."
        ),
        "yokaiCommentLines": [
            "Okay, that one was stronger than it looked. We'll be ready next time.",
        ],
        "clueText": "",
    },
    "success_clue": {
        "shortSummary": "Mission complete — and the yokai uncovered something unexpected.",
        "fullReport": (
            "The dispatch went smoothly until a hidden alcove caught your team's attention. "
            "They lingered just long enough to note the strange markings on the wall "
            "before completing the original task with time to spare."
        ),
        "yokaiCommentLines": [
            "Did you see those symbols? I've never seen anything like them near campus before.",
        ],
        "clueText": "Strange symbols were found scratched into the wall of a hidden alcove.",
    },
}


def _build_mock_dispatch_report_response(messages: list[dict[str, str]]) -> str:
    import json as _json

    last_user = next(
        (m["content"] for m in reversed(messages) if m["role"] == "user"), ""
    )
    if "failed" in last_user:
        entry = _MOCK_DISPATCH_REPORTS["failure"]
    elif "discovered_clues" in last_user and "none" not in last_user.split("Clues discovered:")[-1][:20]:
        entry = _MOCK_DISPATCH_REPORTS["success_clue"]
    else:
        entry = _MOCK_DISPATCH_REPORTS["success"]
    return _json.dumps(entry)


def _build_mock_event_narration_response(messages: list[dict[str, str]]) -> str:
    import json as _json
    import hashlib
    import re

    last_user = next(
        (m["content"] for m in reversed(messages) if m["role"] == "user"), ""
    )
    m = re.search(r"Event:\s*(.+?)\s*\(ID:", last_user)
    key_str = m.group(1).strip() if m else last_user[:40]
    idx = int(hashlib.md5(key_str.encode()).hexdigest(), 16) % len(_MOCK_EVENT_NARRATIONS)
    return _json.dumps(_MOCK_EVENT_NARRATIONS[idx])


def _build_mock_quest_response(messages: list[dict[str, str]]) -> str:
    import json as _json
    import re

    last_user = next(
        (m["content"] for m in reversed(messages) if m["role"] == "user"), ""
    )

    # "Generate N short campus yokai quest(s)" — extract the leading digit
    m = re.search(r"Generate\s+(\d+)\s+short", last_user, re.IGNORECASE)
    try:
        count = int(m.group(1)) if m else 1
    except Exception:
        count = 1
    count = max(1, min(3, count))

    return _json.dumps({"quests": _MOCK_QUEST_DRAFTS[:count]})


_MOCK_WORLD_PACK = {
    "id": "pack_rooftop_shrine_01",
    "title": "Rooftop Shrine Side Area",
    "description": (
        "A secluded shrine platform on the school rooftop, overgrown with moss and draped in faded charms. "
        "Students rarely venture here after hours, but those who do report hearing distant bells and feeling watched. "
        "Yokai of the Eerie and Mysterious tribes are drawn to the lingering spiritual energy."
    ),
    "theme": "mystery",
    "biomeType": "rooftop",
    "recommendedLevel": 6,
    "contentStatus": "draft",
    "zones": [
        {
            "id": "zone_rooftop_shrine",
            "name": "Rooftop Shrine",
            "description": "A moss-covered shrine platform with a view of the entire campus and a strange spiritual energy.",
            "biomeType": "rooftop",
            "bounds": {"minX": -20, "maxX": 20, "minZ": -20, "maxZ": 20},
            "spawnPoint": [0, 0, 0],
            "ambientTheme": "eerie_twilight",
            "needsReview": True,
        }
    ],
    "buildings": [
        {
            "id": "bld_shrine_pavilion",
            "zoneId": "zone_rooftop_shrine",
            "label": "Shrine Pavilion",
            "position": [0, 0, -8],
            "size": [6, 4, 5],
            "buildingType": "shrine",
            "enterable": True,
            "linkedRoomIds": ["room_shrine_main", "room_shrine_inner"],
            "needsReview": True,
        }
    ],
    "rooms": [
        {
            "id": "room_shrine_main",
            "buildingId": "bld_shrine_pavilion",
            "label": "Main Hall",
            "roomType": "shrine_inner",
            "size": [5, 3, 4],
            "needsReview": True,
        },
        {
            "id": "room_shrine_inner",
            "buildingId": "bld_shrine_pavilion",
            "label": "Offering Chamber",
            "roomType": "storage",
            "size": [3, 2, 3],
            "needsReview": True,
        },
    ],
    "decorations": [
        {
            "id": "dec_torii_gate",
            "zoneId": "zone_rooftop_shrine",
            "label": "Weathered Torii Gate",
            "position": [0, 0, 12],
            "propType": "torii_gate",
            "interactable": False,
            "needsReview": True,
        },
        {
            "id": "dec_stone_lanterns",
            "zoneId": "zone_rooftop_shrine",
            "label": "Stone Lanterns",
            "position": [-5, 0, 8],
            "propType": "stone_lantern",
            "interactable": False,
            "needsReview": True,
        },
        {
            "id": "dec_offering_box",
            "zoneId": "zone_rooftop_shrine",
            "label": "Coin Offering Box",
            "position": [0, 0, -5],
            "propType": "offering_box",
            "interactable": True,
            "explorationPointId": "exp_offering_box_secret",
            "needsReview": True,
        },
        {
            "id": "dec_faded_charms",
            "zoneId": "zone_rooftop_shrine",
            "label": "Faded Paper Charms",
            "position": [4, 0, -8],
            "propType": "omamori_string",
            "interactable": False,
            "needsReview": True,
        },
    ],
    "npcs": [
        {
            "id": "npc_shrine_watcher",
            "zoneId": "zone_rooftop_shrine",
            "name": "Old Shrine Keeper",
            "role": "caretaker",
            "position": [3, 0, -6],
            "dialogueHint": "Speaks of a guardian spirit that once protected the school, and a ritual left unfinished decades ago.",
            "modelStatus": "placeholder",
            "needsReview": True,
            "llmGenerated": True,
        }
    ],
    "yokaiSpawns": [
        {
            "id": "spawn_bell_spirit",
            "zoneId": "zone_rooftop_shrine",
            "yokaiNameHint": "Kane-Dama (Bell Soul)",
            "isLLMCreated": True,
            "verificationStatus": "Speculative",
            "spawnWeight": 0.45,
            "position": [-8, 0, -10],
            "triggerType": "proximity",
            "needsReview": True,
            "llmGenerated": True,
        },
        {
            "id": "spawn_charm_weaver",
            "zoneId": "zone_rooftop_shrine",
            "yokaiNameHint": "Ofuda-Ori (Charm Weaver)",
            "isLLMCreated": True,
            "verificationStatus": "Speculative",
            "spawnWeight": 0.25,
            "triggerType": "time_of_day",
            "requiredTimeOfDay": "night",
            "needsReview": True,
            "llmGenerated": True,
        },
    ],
    "explorationPoints": [
        {
            "id": "exp_offering_box_secret",
            "zoneId": "zone_rooftop_shrine",
            "label": "Hidden Compartment in Offering Box",
            "position": [0, 0, -5],
            "hint": "The worn wood of the offering box has a small latch on the underside. Something is tucked inside.",
            "rewardType": "codex_clue",
            "needsReview": True,
        }
    ],
    "randomEventTriggers": [
        {
            "id": "event_bells_at_dusk",
            "zoneId": "zone_rooftop_shrine",
            "title": "Bells at Dusk",
            "description": "As the sun touches the horizon, a single clear bell tone rings across the rooftop — though there is no bell in sight.",
            "eventType": "atmospheric",
            "triggerKind": "zoneEnter",
            "probability": 0.35,
            "needsReview": True,
        }
    ],
    "questDrafts": [
        {
            "id": "quest_unfinished_ritual",
            "title": "The Unfinished Ritual",
            "description": "The old shrine keeper says a purification ritual was never completed, and a restless spirit has lingered ever since. She asks for your help.",
            "category": "exploration",
            "startingNPCId": "npc_shrine_watcher",
            "objectives": [
                {"type": "visitArea",    "description": "Explore the Rooftop Shrine.", "targetId": "zone_rooftop_shrine"},
                {"type": "inspectObject","description": "Examine the old offering box.", "targetId": "dec_offering_box"},
                {"type": "discoverYokai","description": "Find the Bell Soul yokai near the pavilion."},
            ],
            "rewards": ["Small EXP reward", "Shrine Charm item stub"],
            "needsReview": True,
        }
    ],
    "travelGates": [
        {
            "id": "gate_shrine_to_rooftop",
            "fromZoneId": "zone_rooftop_shrine",
            "toZoneId": "area_school_rooftop",
            "position": [18, 0, 0],
            "label": "Back to Main Rooftop",
            "unlockConditionHint": "Always open.",
            "needsReview": True,
        }
    ],
}


def _build_mock_world_pack_response(messages: list[dict[str, str]]) -> str:
    import json as _json
    return _json.dumps(_MOCK_WORLD_PACK)


_MOCK_INDOOR_LEVEL = {
    "id": "indoor_old_library_mock",
    "title": "Old Library Interior (Mock)",
    "description": "A two-storey dusty library with a grand reading hall and a hidden archive above.",
    "buildingTheme": "library",
    "biomeType": "library",
    "recommendedLevel": 5,
    "contentStatus": "draft",
    "floors": [
        {"id": "floor_g", "index": 0, "elevation": 0, "bounds": {"minX": -20, "maxX": 20, "minZ": -20, "maxZ": 20}, "label": "Ground Floor", "needsReview": True},
        {"id": "floor_1", "index": 1, "elevation": 5, "bounds": {"minX": -20, "maxX": 20, "minZ": -20, "maxZ": 20}, "label": "Archive Floor", "needsReview": True},
    ],
    "floorOpenings": [
        {"id": "open_1", "floorId": "floor_1", "rect": {"x": 0, "z": 12, "w": 6, "d": 6}, "label": "Stair Opening", "needsReview": True},
    ],
    "stairwells": [
        {"id": "stair_g1", "fromFloorId": "floor_g", "toFloorId": "floor_1", "position": [0, 0, 12], "footprint": [6, 8], "label": "Main Stairs", "needsReview": True},
    ],
    "rooms": [
        {"id": "room_hall", "floorId": "floor_g", "label": "Reading Hall", "roomType": "hall", "rect": {"x": 0, "z": -4, "w": 18, "d": 16}, "connections": ["hall_g"], "needsReview": True},
        {"id": "room_archive", "floorId": "floor_1", "label": "Archive", "roomType": "storage", "rect": {"x": 0, "z": -4, "w": 16, "d": 14}, "connections": ["hall_1"], "needsReview": True},
    ],
    "hallways": [
        {"id": "hall_g", "floorId": "floor_g", "label": "Ground Corridor", "rect": {"x": 0, "z": 10, "w": 8, "d": 12}, "width": 8, "connections": ["room_hall"], "needsReview": True},
        {"id": "hall_1", "floorId": "floor_1", "label": "Archive Corridor", "rect": {"x": 0, "z": 10, "w": 8, "d": 12}, "width": 8, "connections": ["room_archive"], "needsReview": True},
    ],
    "decorations": [
        {"id": "dec_shelf", "zoneId": "floor_g", "label": "Tall Bookshelf", "position": [-6, 0, -4], "propType": "bookshelf", "interactable": False, "needsReview": True},
    ],
    "lockedDoors": [
        {"id": "door_archive", "floorId": "floor_1", "position": [0, 5, 3], "label": "Archive Door", "unlockHint": "Find the brass key.", "needsReview": True},
    ],
    "explorationPoints": [
        {"id": "exp_desk", "zoneId": "floor_g", "label": "Librarian's Desk", "position": [4, 0, -4], "needsReview": True},
    ],
    "npcs": [
        {"id": "npc_librarian", "zoneId": "floor_g", "name": "Old Librarian", "role": "caretaker", "position": [4, 0, -2], "modelStatus": "placeholder", "needsReview": True, "llmGenerated": True},
    ],
    "yokaiSpawns": [
        {"id": "spawn_paper", "zoneId": "floor_1", "yokaiNameHint": "Kami-Mushi (Paper Bug)", "isLLMCreated": True, "verificationStatus": "Speculative", "spawnWeight": 0.4, "triggerType": "proximity", "needsReview": True, "llmGenerated": True},
    ],
    "randomEvents": [
        {"id": "ev_whisper", "zoneId": "floor_1", "title": "Whispering Pages", "description": "Pages rustle on their own.", "eventType": "atmospheric", "triggerKind": "zoneEnter", "probability": 0.3, "needsReview": True},
    ],
    "questDrafts": [
        {"id": "quest_archive", "title": "Into the Archive", "description": "Investigate the sealed archive.", "category": "exploration", "objectives": [{"type": "visitArea", "description": "Reach the archive floor."}], "rewards": ["Old Key"], "needsReview": True},
    ],
    "travelGates": [
        {"id": "gate_exit", "fromZoneId": "floor_g", "toZoneId": "area_central_courtyard", "position": [0, 0, -18], "label": "Exit to Courtyard", "needsReview": True},
    ],
    "bossGate": None,
}


def _build_mock_indoor_level_response(messages: list[dict[str, str]]) -> str:
    import json as _json
    return _json.dumps(_MOCK_INDOOR_LEVEL)


_MOCK_OUTDOOR_REGION = {
    "id": "outdoor_mountain_trail_mock",
    "title": "Mountain Trail (Mock)",
    "description": "A winding mountain trail past a shrine gate, a lookout tower and a rope bridge over a stream.",
    "theme": "wilds",
    "biomeType": "mountain",
    "recommendedLevel": 6,
    "contentStatus": "draft",
    "zones": [
        {"id": "zone_trail", "name": "Mountain Trail", "description": "A steep, winding path.", "biomeType": "mountain", "bounds": {"minX": -40, "maxX": 40, "minZ": -40, "maxZ": 40}, "spawnPoint": [0, 0, -30], "needsReview": True},
    ],
    "terrainPatches": [
        {"id": "ter_path", "zoneId": "zone_trail", "terrainType": "path", "position": [0, 0, 0], "size": [6, 70], "needsReview": True},
    ],
    "elevationAreas": [
        {"id": "elev_ridge", "zoneId": "zone_trail", "position": [14, 0, 10], "size": [20, 16], "height": 6, "label": "Ridge", "needsReview": True},
    ],
    "roads": [],
    "paths": [
        {"id": "path_main", "zoneId": "zone_trail", "points": [[0, -30], [0, 0], [6, 20]], "width": 4, "label": "Trail", "needsReview": True},
    ],
    "waterAreas": [
        {"id": "water_stream", "zoneId": "zone_trail", "position": [-10, 0, 6], "size": [30, 4], "label": "Mountain Stream", "needsReview": True},
    ],
    "bridges": [
        {"id": "bridge_rope", "zoneId": "zone_trail", "position": [-4, 0, 6], "size": [3, 1, 8], "label": "Rope Bridge", "needsReview": True},
    ],
    "landmarks": [
        {"id": "lm_gate", "zoneId": "zone_trail", "label": "Shrine Gate", "position": [0, 0, -20], "landmarkType": "gate", "needsReview": True},
        {"id": "lm_tower", "zoneId": "zone_trail", "label": "Lookout Tower", "position": [16, 0, 12], "landmarkType": "tower", "needsReview": True},
        {"id": "lm_peak", "zoneId": "zone_trail", "label": "Summit Cairn", "position": [4, 0, 28], "landmarkType": "peak", "needsReview": True},
    ],
    "decorations": [
        {"id": "dec_lantern", "zoneId": "zone_trail", "label": "Stone Lantern", "position": [2, 0, -18], "propType": "stone_lantern", "interactable": False, "needsReview": True},
    ],
    "npcs": [
        {"id": "npc_ranger", "zoneId": "zone_trail", "name": "Trail Ranger", "role": "guide", "position": [0, 0, -28], "modelStatus": "placeholder", "needsReview": True, "llmGenerated": True},
    ],
    "yokaiSpawns": [
        {"id": "sp_tengu", "zoneId": "zone_trail", "yokaiNameHint": "Kaze-Tengu (Wind Tengu)", "isLLMCreated": True, "verificationStatus": "Speculative", "spawnWeight": 0.4, "triggerType": "proximity", "needsReview": True, "llmGenerated": True},
        {"id": "sp_kappa", "zoneId": "zone_trail", "yokaiNameHint": "Sawa-Kappa (Stream Kappa)", "isLLMCreated": True, "verificationStatus": "Speculative", "spawnWeight": 0.3, "triggerType": "proximity", "needsReview": True, "llmGenerated": True},
        {"id": "sp_oni", "zoneId": "zone_trail", "yokaiNameHint": "Iwa-Oni (Rock Oni)", "isLLMCreated": True, "verificationStatus": "Speculative", "spawnWeight": 0.2, "triggerType": "time_of_day", "requiredTimeOfDay": "night", "needsReview": True, "llmGenerated": True},
    ],
    "randomEventTriggers": [
        {"id": "ev_mist", "zoneId": "zone_trail", "title": "Sudden Mist", "description": "A cold mist rolls down the slope.", "eventType": "weather", "triggerKind": "zoneEnter", "probability": 0.3, "needsReview": True},
        {"id": "ev_rockfall", "zoneId": "zone_trail", "title": "Loose Rocks", "description": "Pebbles skitter down the path.", "eventType": "hazard", "triggerKind": "proximity", "probability": 0.2, "needsReview": True},
    ],
    "explorationPoints": [
        {"id": "exp_shrine", "zoneId": "zone_trail", "label": "Roadside Shrine", "position": [2, 0, -20], "needsReview": True},
        {"id": "exp_view", "zoneId": "zone_trail", "label": "Scenic Overlook", "position": [16, 6, 12], "needsReview": True},
        {"id": "exp_cave", "zoneId": "zone_trail", "label": "Hidden Cave", "position": [-14, 0, 18], "needsReview": True},
        {"id": "exp_spring", "zoneId": "zone_trail", "label": "Cold Spring", "position": [-8, 0, 4], "needsReview": True},
        {"id": "exp_cairn", "zoneId": "zone_trail", "label": "Summit Cairn", "position": [4, 0, 28], "needsReview": True},
    ],
    "travelGates": [
        {"id": "gate_base", "zoneId": "zone_trail", "fromZoneId": "zone_trail", "toZoneId": "area_forest_edge", "position": [0, 0, -38], "label": "Down to Forest Edge", "needsReview": True},
    ],
    "mapMarkers": [],
    "bossGates": [],
}


def _build_mock_outdoor_region_response(messages: list[dict[str, str]]) -> str:
    import json as _json
    return _json.dumps(_MOCK_OUTDOOR_REGION)


_MOCK_CAMPAIGN_PLAN = {
    "nextRecommendedContentType": "outdoor",
    "reason": "The player has cleared the early campus quests but no coastal biome exists yet; a seaside region adds variety and follows the unresolved harbor mystery thread.",
    "suggestedBiome": "coast",
    "suggestedLevelRange": {"min": 4, "max": 7},
    "suggestedQuestTheme": "investigate strange tides and a missing fisherman",
    "suggestedYokaiRoles": ["scout", "friendly", "hidden"],
    "suggestedBossType": "tidal guardian spirit blocking the lighthouse",
    "suggestedWorldPackPrompt": "A windswept coastal village with a lighthouse, fishing docks, tide pools and hidden sea-spirit yokai. Include a short investigation quest about strange tides and a clear path along the waterfront.",
    "contentBudgetRecommendation": {"maxZones": 1, "maxNPCs": 4, "maxYokaiSpawns": 5, "maxQuests": 2},
    "risks": ["Coastal water rendering is placeholder only", "Boss is a stub and needs balancing"],
    "needsReview": True,
}


def _build_mock_campaign_plan_response(messages: list[dict[str, str]]) -> str:
    import json as _json
    return _json.dumps(_MOCK_CAMPAIGN_PLAN)


_MOCK_YOKAI_DESIGN = {
    "id": "genyokai_mistfox",
    "name": "Mistfox",
    "tribe": "Mysterious",
    "rank": "C",
    "roles": ["scout", "attacker"],
    "rarityTier": "uncommon",
    "biomeTags": ["forest"],
    "personalityTags": ["curious", "elusive"],
    "baseStats": {"hp": 42, "attack": 14, "defense": 7, "spirit": 12, "speed": 15,
                   "luck": 6, "friendshipPower": 8, "explorationPower": 10, "bossPower": 4, "supportPower": 5},
    "growthProfileId": "growth_balanced",
    "skillIds": ["skill_strike", "skill_pathfind"],
    "passiveAbilityIds": ["passive_seeker"],
    "friendshipProfileId": "friendship_normal",
    "dispatchProfileId": "dispatch_explorer",
    "modelAssetId": "cat_fantasy",
    "behavior": "hostile",
    "codex": {"shortDescription": "A pale fox-spirit that drifts through forest mist.",
               "discoveryHint": "Seen near misty forest trails at dusk.", "habitatTags": ["forest"]},
    "needsReview": True,
}


def _build_mock_yokai_design_response(messages: list[dict[str, str]]) -> str:
    import json as _json
    return _json.dumps(_MOCK_YOKAI_DESIGN)


def _build_mock_battle_director_response(messages: list[dict[str, str]]) -> str:
    import json as _json
    import re

    last_user = next((m["content"] for m in reversed(messages) if m["role"] == "user"), "")
    m = re.search(r"Desired tone:\s*(.+)", last_user, re.IGNORECASE)
    tone = (m.group(1).strip().lower() if m else "")

    if "boss" in tone or "taunt" in tone:
        lines = ["哼……你逼我認真了！", "別以為這樣就贏得了我！"]
        intent = "Boss 正凝聚妖力，似乎在準備強力一擊。"
        event = "bossPreparesSpecial"
    elif "victory" in tone or "win" in tone:
        lines = ["這一戰，是你們的了。", "做得好——它已無力再戰。"]
        intent = ""
        event = ""
    elif "defeat" in tone or "lose" in tone or "lost" in tone:
        lines = ["可惡……再強一點，下次再來挑戰吧。"]
        intent = ""
        event = ""
    elif "intent" in tone:
        lines = ["敵方壓低身形，氣息變得謹慎。"]
        intent = "敵方轉為謹慎，似乎想拖延。"
        event = "enemyBecomesCautious"
    else:
        lines = ["戰意正濃，塵土在競技場中升騰！"]
        intent = ""
        event = ""

    return _json.dumps({
        "dialogueLines": lines,
        "suggestedEnemyIntent": intent,
        "suggestedBattleEvent": event,
        "narrativeText": "光與塵在競技台上交織，戰意攀至頂點。",
        "confidence": 0.6,
        "needsValidation": True,
    })


def _build_mock_activity_director_response(messages: list[dict[str, str]]) -> str:
    import json as _json
    import re

    last_user = next((m["content"] for m in reversed(messages) if m["role"] == "user"), "")
    area = ""
    m = re.search(r"Current area:\s*(.+)", last_user, re.IGNORECASE)
    if m:
        area = m.group(1).strip().lower()
    allowed = ""
    m = re.search(r"Allowed activity types[^:]*:\s*(.+)", last_user, re.IGNORECASE)
    if m:
        allowed = m.group(1).strip().lower()

    def _allow(kind: str) -> bool:
        return kind.lower() in allowed if allowed else True

    # Theme the suggestion off the area, but only pick an allowed type.
    if ("harbor" in area or "port" in area or "beach" in area) and _allow("collectionRush"):
        act = "collectionRush"
        title = "海濱拾光"
        intro = "海風捲起閃爍的碎光，散落在港邊。趁退潮，把它們收進口袋吧！"
    elif ("forest" in area or "shrine" in area) and _allow("enemyRush"):
        act = "enemyRush"
        title = "林間突襲"
        intro = "林影騷動，妖怪自四方湧現——守住陣腳，迎擊來犯者！"
    elif ("shrine" in area) and _allow("defenseZone"):
        act = "defenseZone"
        title = "神社守護儀式"
        intro = "御神核微微發光，邪祟正欲靠近。守住它，直到風波平息。"
    elif _allow("race"):
        act = "race"
        title = "夜間校園競速"
        intro = "月光灑在中庭，妖怪們在起跑線上躍躍欲試。衝向終點吧！"
    else:
        act = (allowed.split(",")[0].strip() if allowed else "race") or "race"
        title = "妖怪小遊戲"
        intro = "一場即興的妖怪小遊戲，正等著你加入。"

    return _json.dumps({
        "suggestedActivityType": act,
        "activityTitle": title,
        "introNarration": intro,
        "rivalLines": ["哼，別以為你能贏過我！", "讓你見識真正的實力。"],
        "participantLines": ["我們一起上吧！", "交給我，沒問題的！"],
        "resultCommentaryTemplates": ["漂亮的一場！這份默契無人能敵。", "雖敗猶榮，下次必能更進一步。"],
        "suggestedTags": ["campus", "casual", act.lower()],
        "confidence": 0.6,
        "needsValidation": True,
    })


def _build_mock_response(messages: list[dict[str, str]]) -> str:
    import hashlib
    import json as _json
    import re

    last_user = next(
        (m["content"] for m in reversed(messages) if m["role"] == "user"), ""
    )

    # Extract specific field values from the formatted prompt
    def field(label: str) -> str:
        m = re.search(rf"{re.escape(label)}:\s*(.+)", last_user, re.IGNORECASE)
        return m.group(1).strip().lower() if m else ""

    location   = field("Location")
    tone_val   = field("Tone")
    quest_val  = field("Active Quests")
    max_l_str  = field("Write")  # "Write N line(s)..."
    try:
        max_lines = int(re.search(r"\d+", max_l_str).group()) if max_l_str else 1
    except Exception:
        max_lines = 1

    has_real_quest = quest_val not in ("none", "no active quest", "")

    if has_real_quest:
        primary = "I've been looking into this for weeks. There's something unusual about the old records — I need your help to find out what."
        secondary = "Check the east wing of the library — there's a locked cabinet nobody has opened in years."
    elif "rooftop" in location or "garden" in location:
        primary = "The rooftop garden gets quiet at dusk. That's when the Mysterious ones come out to think."
        secondary = "I saw something shimmer near the railing last night — too quick to follow with ordinary eyes."
    elif "library" in location:
        primary = "The old library wing hasn't been properly catalogued in decades. Who knows what — or who — settled in there."
        secondary = "Some of those shelves haven't been touched since the renovation. Yokai love undisturbed places."
    elif "cafeteria" in location:
        primary = "The lunch rush is calmer than usual. I think a Heartful-Tribe yokai has been keeping the peace."
        secondary = "Don't tell the head chef, but the soup tastes different when that little spirit is around."
    elif "gymnasium" in location or "gym" in location:
        primary = "Something's been moving the equipment around at night. The coach blames students, but I have my suspicions."
        secondary = "A Tough-Tribe yokai has probably claimed the weight room. They love a good challenge."
    elif "mysterious" in tone_val or "eerie" in tone_val:
        primary = "You feel it too, don't you? Something is watching from beyond the hedge."
        secondary = "Don't look directly at it. Eerie-Tribe ones tend to vanish the moment you focus on them."
    elif "boss" in tone_val:
        primary = "You dare approach me? Your yokai team had better be ready for what comes next."
        secondary = "I've been watching you grow stronger. It changes nothing."
    elif "funny" in tone_val:
        primary = "Oh! You startled me. I was just trying to convince this little guy to stop hiding in my lunchbox."
        secondary = "He has excellent taste, honestly. It was a really good onigiri."
    else:
        seed = f"{location}{tone_val}"
        idx = int(hashlib.md5(seed.encode()).hexdigest(), 16) % len(_MOCK_LINES)
        primary = _MOCK_LINES[idx]
        secondary = _MOCK_LINES[(idx + 1) % len(_MOCK_LINES)]

    lines = [primary] if max_lines <= 1 else [primary, secondary]
    emotion = (
        "suspicious" if has_real_quest else
        "mysterious" if "mysterious" in tone_val or "eerie" in tone_val else
        "angry" if "boss" in tone_val else
        "happy" if "funny" in tone_val else
        "neutral"
    )
    next_action = (
        "offer_quest" if has_real_quest else
        "warn_player" if "boss" in tone_val else
        "give_hint" if "mysterious" in tone_val else
        "none"
    )
    return _json.dumps({
        "lines": lines,
        "suggestedEmotion": emotion,
        "suggestedNextAction": next_action,
    })
