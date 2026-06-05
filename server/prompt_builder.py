import os
import config


def _load(template_name: str) -> str:
    path = os.path.join(config.PROMPT_DIR, template_name)
    with open(path, encoding="utf-8") as f:
        return f.read()


def build_dialogue_messages(req) -> list[dict[str, str]]:
    template = _load("dialogue_prompt.txt")

    speaker_name = req.speakerName or req.npcName or req.speakerId or "Unknown"
    speaker_role = req.speakerRole or req.npcRole or "unknown"
    speaker_type = getattr(req, "speakerType", "npc") or "npc"
    area_name    = req.areaName or req.areaId or req.currentAreaId or "Campus"
    tone_val     = req.tone or req.mood or "friendly"
    current_q    = (
        ", ".join(req.currentQuestIds)
        if req.currentQuestIds
        else (req.questStatus or "none")
    )
    completed_q  = ", ".join(req.completedQuestIds) if req.completedQuestIds else "none"
    active_yokai = ", ".join(req.activeYokaiIds) if req.activeYokaiIds else "none"
    friendship   = req.friendshipSummary or req.playerProgressSummary or req.contextHint or "No data."
    events       = req.recentEventSummary or "No recent events."

    user_content = template.format(
        speaker_name=speaker_name,
        speaker_type=speaker_type,
        speaker_role=speaker_role,
        area_name=area_name,
        tone=tone_val,
        player_level=req.playerLevel,
        active_yokai=active_yokai,
        current_quests=current_q,
        completed_quests=completed_q,
        friendship_summary=friendship,
        recent_event_summary=events,
        max_lines=req.maxLines,
        language=req.language,
    )
    return [
        {
            "role": "system",
            "content": (
                "You are a dialogue writer for a Japanese school campus yokai RPG. "
                "All content must be original placeholder text for this prototype — never reproduce official lore. "
                "Output valid JSON only. No text outside the JSON object."
            ),
        },
        {"role": "user", "content": user_content},
    ]


def build_quest_draft_messages(req) -> list[dict[str, str]]:
    template = _load("quest_draft_prompt.txt")
    area_name  = req.areaName or req.areaId
    npc_hint   = ", ".join(req.involvedNpcIds) if req.involvedNpcIds else "none specified"
    active_q   = ", ".join(req.activeQuestIds) if req.activeQuestIds else "none"
    theme      = req.themeHint or "general campus adventure"
    user_content = template.format(
        area_name=area_name,
        area_id=req.areaId,
        category=req.category,
        difficulty=req.difficulty,
        player_level=req.playerLevel,
        theme_hint=theme,
        npc_hint=npc_hint,
        active_quests=active_q,
        quest_count=req.questCount,
    )
    return [
        {
            "role": "system",
            "content": (
                "You are a quest designer for a Japanese campus yokai RPG prototype. "
                "Create original quests — never reproduce official game content. "
                "Only use objective types from the whitelist. Output valid JSON only."
            ),
        },
        {"role": "user", "content": user_content},
    ]


def build_event_narration_messages(req) -> list[dict[str, str]]:
    template = _load("event_narration_prompt.txt")
    area_name   = req.areaName or req.areaId
    npc_names   = ", ".join(req.involvedNPCNames)  if req.involvedNPCNames  else "none"
    yokai_names = ", ".join(req.involvedYokaiNames) if req.involvedYokaiNames else "none"
    tags        = ", ".join(req.contextTags)        if req.contextTags        else "none"
    user_content = template.format(
        event_title=req.eventTitle or req.eventId,
        event_id=req.eventId,
        event_category=req.eventCategory,
        area_name=area_name,
        area_id=req.areaId,
        biome_type=req.biomeType,
        time_of_day=req.timeOfDay,
        weather=req.weather,
        npc_names=npc_names,
        yokai_names=yokai_names,
        reward_summary=req.rewardSummary or "none",
        tone=req.tone,
        tags=tags,
        max_length=req.maxLength,
    )
    return [
        {
            "role": "system",
            "content": (
                "You are an event narrator for a Japanese campus yokai RPG prototype. "
                "Write vivid second-person narration — original content only, never official lore. "
                "Output valid JSON only."
            ),
        },
        {"role": "user", "content": user_content},
    ]


def build_yokai_codex_messages(req) -> list[dict[str, str]]:
    template = _load("yokai_codex_prompt.txt")
    biome_tags = ", ".join(req.biomeTags or req.habitatTags) or "unknown"
    user_content = template.format(
        yokai_name=req.yokaiName or req.yokaiId,
        romaji_name=req.romajiName or req.yokaiName or req.yokaiId,
        tribe=req.tribe,
        roles=", ".join(req.roles) or "none",
        biome_tags=biome_tags,
        personality_tags=", ".join(req.personalityTags) or "unknown",
        stats_summary=req.statsSummary or "unknown",
        friendship_summary=req.friendshipProfileSummary or "standard",
        dispatch_summary=req.dispatchProfileSummary or "standard",
        tone=req.tone,
        language=req.language,
    )
    return [
        {"role": "system", "content": (
            "You are a yokai codex writer for a Japanese campus RPG prototype. "
            "Write vivid original placeholder encyclopedia entries — never official lore. "
            "Output valid JSON only."
        )},
        {"role": "user", "content": user_content},
    ]


def build_world_pack_messages(req) -> list[dict[str, str]]:
    from schemas import DEFAULT_CONTENT_BUDGET
    template = _load("world_pack_prompt.txt")
    budget = {**DEFAULT_CONTENT_BUDGET, **req.contentBudget}
    connections = ", ".join(req.requiredConnections) if req.requiredConnections else "none specified"
    existing = req.existingWorldSummary or (
        "area_central_courtyard (Central Courtyard), area_old_library_entrance (Old Library Entrance), "
        "area_school_rooftop (School Rooftop), area_shrine_path (Shrine Path), "
        "area_forest_edge (Forest Edge), area_school_entrance (School Entrance)"
    )
    yokai_summary = req.availableYokaiSummary or "none specified"
    npc_summary = req.availableNPCSummary or "none specified"
    user_content = template.format(
        design_prompt=req.designPrompt,
        target_biome=req.targetBiome,
        recommended_level=req.recommendedLevel,
        existing_world_summary=existing,
        available_yokai_summary=yokai_summary,
        available_npc_summary=npc_summary,
        required_connections=connections,
        max_zones=budget["maxZones"],
        max_buildings=budget["maxBuildings"],
        max_rooms=budget["maxRooms"],
        max_decorations=budget["maxDecorations"],
        max_npcs=budget["maxNPCs"],
        max_yokai_spawns=budget["maxYokaiSpawns"],
        max_exploration=budget["maxExplorationPoints"],
        max_events=budget["maxRandomEvents"],
        max_quests=budget["maxQuests"],
        max_travel_gates=budget["maxTravelGates"],
    )
    return [
        {
            "role": "system",
            "content": (
                "You are a world content designer for a Japanese campus yokai RPG prototype. "
                "Generate original placeholder zone content — never reproduce official copyrighted material. "
                "Output valid JSON only. No text outside the JSON. No markdown fences."
            ),
        },
        {"role": "user", "content": user_content},
    ]


def build_indoor_level_messages(req) -> list[dict[str, str]]:
    template = _load("indoor_level_prompt.txt")
    user_content = template.format(
        design_prompt=req.designPrompt,
        building_type=req.buildingType,
        theme=req.theme,
        floor_count=req.floorCount,
        floor_count_minus_1=max(0, req.floorCount - 1),
        size=req.size,
        density=req.density,
        recommended_level=req.recommendedLevel,
    )
    return [
        {
            "role": "system",
            "content": (
                "You are an indoor level designer for a Japanese campus yokai RPG prototype. "
                "Generate original placeholder multi-floor building layouts — never reproduce "
                "official copyrighted material. Floors must be walkable: every upper floor needs "
                "a stairwell and a floor opening so the player can go up. "
                "Output valid JSON only. No text outside the JSON. No markdown fences."
            ),
        },
        {"role": "user", "content": user_content},
    ]


def build_outdoor_region_messages(req) -> list[dict[str, str]]:
    template = _load("outdoor_region_prompt.txt")
    existing = req.existingWorldSummary or "none specified"
    user_content = template.format(
        design_prompt=req.designPrompt,
        target_biome=req.targetBiome,
        size=req.size,
        density=req.density,
        recommended_level=req.recommendedLevel,
        existing_world_summary=existing,
    )
    return [
        {
            "role": "system",
            "content": (
                "You are an outdoor region designer for a Japanese campus yokai RPG prototype. "
                "Generate original placeholder open-world regions — never reproduce official "
                "copyrighted material. Avoid empty flat planes: every zone needs landmarks, a "
                "clear exploration route, and points of interest. "
                "Output valid JSON only. No text outside the JSON. No markdown fences."
            ),
        },
        {"role": "user", "content": user_content},
    ]


def build_dispatch_report_messages(req) -> list[dict[str, str]]:
    template = _load("dispatch_report_prompt.txt")
    yokai_names = ", ".join(req.assignedYokaiNames) if req.assignedYokaiNames else (req.yokaiName or "unknown")
    zone = req.zoneName or req.areaId or "unknown area"
    title = req.taskTitle or req.taskType or "dispatch mission"
    if req.success:
        outcome = "succeeded"
    elif req.outcome == "partial":
        outcome = "failed (partial rewards)"
    else:
        outcome = "failed"
    rewards = ", ".join(req.rewards) if req.rewards else ("none" if not req.success else "standard rewards")
    clues = ", ".join(req.discoveredClues) if req.discoveredClues else "none"
    boss_fx = ", ".join(req.bossWeakeningEffects) if req.bossWeakeningEffects else "none"
    user_content = template.format(
        task_title=title,
        task_type=req.taskType or req.outcome,
        zone_name=zone,
        yokai_names=yokai_names,
        outcome=outcome,
        rewards=rewards,
        discovered_clues=clues,
        boss_effects=boss_fx,
        tone=req.tone,
        max_length=req.maxLength,
    )
    return [
        {"role": "system", "content": (
            "You are a dispatch reporter for a Japanese campus yokai RPG prototype. "
            "Write vivid original mission log entries — never official lore. "
            "Output valid JSON only."
        )},
        {"role": "user", "content": user_content},
    ]
