from __future__ import annotations
from datetime import datetime, timezone
from typing import Any, Literal
from pydantic import BaseModel, Field


# ── Shared metadata ───────────────────────────────────────────────────────────
class LLMContentMetadata(BaseModel):
    generatedBy: str
    modelName: str
    promptVersion: str
    generatedAt: str
    needsReview: bool = True
    contentSafetyLevel: Literal["safe", "review", "blocked"] = "review"
    source: Literal["llm"] = "llm"


def build_metadata(model_name: str) -> LLMContentMetadata:
    from config import PROMPT_VERSION
    return LLMContentMetadata(
        generatedBy="local-llm-adapter",
        modelName=model_name,
        promptVersion=PROMPT_VERSION,
        generatedAt=datetime.now(timezone.utc).isoformat(),
    )


# ── Health ────────────────────────────────────────────────────────────────────
class HealthResponse(BaseModel):
    available: bool
    modelName: str
    serverUrl: str
    latencyMs: float | None = None
    error: str | None = None


# ── Dialogue ──────────────────────────────────────────────────────────────────
class DialogueGenerationRequest(BaseModel):
    # Phase 43 fields
    speakerId: str = ""
    speakerName: str = ""
    speakerType: Literal["npc", "yokai", "boss", "system"] = "npc"
    speakerRole: str = "unknown"
    areaId: str = ""
    areaName: str = ""
    currentQuestIds: list[str] = Field(default_factory=list)
    completedQuestIds: list[str] = Field(default_factory=list)
    playerLevel: int = 1
    activeYokaiIds: list[str] = Field(default_factory=list)
    friendshipSummary: str = ""
    recentEventSummary: str = ""
    tone: str = "friendly"
    maxLines: int = Field(default=2, ge=1, le=4)
    language: str = "zh-TW"
    # legacy compat (Phase 42 / LLMDebugPanel)
    npcId: str = ""
    npcName: str = ""
    npcRole: str = ""
    currentAreaId: str = ""
    questStatus: str = "none"
    playerProgressSummary: str = ""
    playerQuestIds: list[str] = Field(default_factory=list)
    contextHint: str = ""
    mood: str = "neutral"

class DialogueGenerationResult(BaseModel):
    lines: list[str]
    suggestedEmotion: str | None = None
    suggestedNextAction: str | None = None
    speakerLabel: str
    llmGenerated: bool = True
    metadata: LLMContentMetadata


# ── Quest Draft ───────────────────────────────────────────────────────────────
OBJECTIVE_TYPE_WHITELIST: frozenset[str] = frozenset({
    "talkToNPC", "collectItem", "visitArea", "inspectObject",
    "discoverYokai", "recruitYokai", "defeatYokai",
    "completeDispatchTask", "unlockDoor", "triggerEvent",
})
QUEST_CATEGORIES: frozenset[str] = frozenset({
    "main", "side", "friendship", "dispatch", "boss", "exploration", "daily",
})
QUEST_DIFFICULTIES: frozenset[str] = frozenset({"easy", "medium", "hard"})


class QuestObjectiveDraft(BaseModel):
    type: str
    description: str
    targetId: str | None = None
    targetCount: int | None = None


class QuestDraftData(BaseModel):
    title: str
    description: str
    category: str = "side"
    startingNPCId: str | None = None
    recommendedAreaId: str = ""
    objectives: list[QuestObjectiveDraft]
    rewards: list[str] = Field(default_factory=list)
    relatedYokaiIds: list[str] = Field(default_factory=list)
    estimatedDifficulty: str = "medium"
    requiredPlayerLevel: int = 1
    tags: list[str] = Field(default_factory=list)
    proposedNewContent: list[str] = Field(default_factory=list)


class QuestDraftGenerationRequest(BaseModel):
    areaId: str
    areaName: str = ""
    category: str = "side"
    difficulty: str = "medium"
    questCount: int = Field(default=1, ge=1, le=3)
    themeHint: str = ""
    involvedNpcIds: list[str] = Field(default_factory=list)
    involvedYokaiIds: list[str] = Field(default_factory=list)
    playerLevel: int = 1
    activeQuestIds: list[str] = Field(default_factory=list)


class QuestDraftGenerationResult(BaseModel):
    drafts: list[QuestDraftData]
    validationPassed: bool
    validationErrors: list[str] = Field(default_factory=list)
    llmGenerated: bool = True
    metadata: LLMContentMetadata


# ── Event Narration ───────────────────────────────────────────────────────────
class EventNarrationRequest(BaseModel):
    # original fields (legacy compat)
    eventId: str
    areaId: str
    timeOfDay: str = "day"
    weather: str = "clear"
    contextTags: list[str] = Field(default_factory=list)
    # Phase 45 extended context
    eventTitle: str = ""
    eventCategory: str = "environmental"
    areaName: str = ""
    biomeType: str = "campus"
    involvedNPCNames: list[str] = Field(default_factory=list)
    involvedYokaiNames: list[str] = Field(default_factory=list)
    rewardSummary: str = ""
    tone: str = "atmospheric"
    maxLength: int = Field(default=120, ge=20, le=300)

class EventNarrationResult(BaseModel):
    narration: str              # previously narrationText
    shortToastText: str
    eventLogText: str
    suggestedFollowUpHint: str = ""
    llmGenerated: bool = True
    metadata: LLMContentMetadata


# ── Yokai Codex ───────────────────────────────────────────────────────────────
class YokaiCodexGenerationRequest(BaseModel):
    yokaiId: str
    yokaiName: str = ""
    romajiName: str = ""
    tribe: str = "Unknown"
    roles: list[str] = Field(default_factory=list)
    biomeTags: list[str] = Field(default_factory=list)
    personalityTags: list[str] = Field(default_factory=list)
    statsSummary: str = ""
    friendshipProfileSummary: str = ""
    dispatchProfileSummary: str = ""
    modelStatus: str = "stub"
    verificationStatus: str = "unverified"
    tone: str = "atmospheric"
    language: str = "en"
    # legacy compat
    habitatTags: list[str] = Field(default_factory=list)

class YokaiCodexGenerationResult(BaseModel):
    shortDescription: str
    longDescription: str = ""
    habitatHint: str = ""
    friendshipHint: str = ""
    dispatchHint: str = ""
    battleHint: str = ""
    bossHint: str = ""
    discoveryHint: str
    warningNotes: list[str] = Field(default_factory=list)
    llmGenerated: bool = True
    metadata: LLMContentMetadata


# ── Dispatch Report ───────────────────────────────────────────────────────────
class DispatchReportGenerationRequest(BaseModel):
    taskTitle: str = ""
    taskType: str = ""
    zoneName: str = ""
    assignedYokaiNames: list[str] = Field(default_factory=list)
    success: bool = True
    rewards: list[str] = Field(default_factory=list)
    discoveredClues: list[str] = Field(default_factory=list)
    bossWeakeningEffects: list[str] = Field(default_factory=list)
    tone: str = "adventurous"
    maxLength: int = Field(default=200, ge=50, le=400)
    # legacy compat
    yokaiName: str = ""
    durationHours: int = 0
    areaId: str = ""
    outcome: Literal["success", "failure", "partial"] = "success"

class DispatchReportGenerationResult(BaseModel):
    shortSummary: str
    fullReport: str = ""
    yokaiCommentLines: list[str] = Field(default_factory=list)
    clueText: str = ""
    llmGenerated: bool = True
    metadata: LLMContentMetadata


# ── World Pack ────────────────────────────────────────────────────────────────
DEFAULT_CONTENT_BUDGET: dict[str, int] = {
    "maxZones": 5,
    "maxBuildings": 20,
    "maxRooms": 40,
    "maxDecorations": 100,
    "maxNPCs": 20,
    "maxYokaiSpawns": 30,
    "maxExplorationPoints": 20,
    "maxRandomEvents": 15,
    "maxQuests": 10,
    "maxBosses": 3,
    "maxTravelGates": 10,
}


class WorldPackGenerationRequest(BaseModel):
    designPrompt: str
    targetBiome: str = "campus"
    recommendedLevel: int = Field(default=5, ge=1, le=50)
    existingWorldSummary: str = ""
    availableYokaiSummary: str = ""
    availableNPCSummary: str = ""
    contentBudget: dict[str, int] = Field(default_factory=dict)
    requiredConnections: list[str] = Field(default_factory=list)
    forbiddenContentRules: list[str] = Field(default_factory=list)
    language: str = "en"


class WorldPackGenerationResult(BaseModel):
    rawText: str
    parsedDraft: dict[str, Any] | None = None
    success: bool
    errorMessage: str | None = None
    llmGenerated: bool = True
    metadata: LLMContentMetadata


# ── Indoor Level (Phase 53) ────────────────────────────────────────────────────
DEFAULT_INDOOR_BUDGET: dict[str, int] = {
    "maxFloors": 6,
    "maxRooms": 40,
    "maxHallways": 20,
    "maxDecorations": 80,
    "maxNPCs": 20,
    "maxYokaiSpawns": 30,
    "maxExplorationPoints": 20,
    "maxRandomEvents": 12,
    "maxQuests": 8,
    "maxTravelGates": 6,
}


class IndoorLevelGenerationRequest(BaseModel):
    designPrompt: str
    buildingType: str = "school_building"
    floorCount: int = Field(default=3, ge=1, le=6)
    theme: str = "campus"
    size: str = "medium"        # small | medium | large
    density: str = "medium"     # sparse | medium | dense
    recommendedLevel: int = Field(default=5, ge=1, le=50)
    contentBudget: dict[str, int] = Field(default_factory=dict)
    language: str = "en"


class IndoorLevelGenerationResult(BaseModel):
    rawText: str
    parsedDraft: dict[str, Any] | None = None
    success: bool
    errorMessage: str | None = None
    llmGenerated: bool = True
    metadata: LLMContentMetadata


# ── Outdoor Region (Phase 54) ───────────────────────────────────────────────────
DEFAULT_OUTDOOR_BUDGET: dict[str, int] = {
    "maxZones": 3,
    "maxTerrainPatches": 40,
    "maxElevationAreas": 20,
    "maxRoads": 20,
    "maxPaths": 20,
    "maxWaterAreas": 12,
    "maxBridges": 10,
    "maxLandmarks": 15,
    "maxDecorations": 80,
    "maxNPCs": 20,
    "maxYokaiSpawns": 30,
    "maxExplorationPoints": 25,
    "maxRandomEvents": 15,
    "maxTravelGates": 8,
}


class OutdoorRegionGenerationRequest(BaseModel):
    designPrompt: str
    targetBiome: str = "forest"
    size: str = "medium"
    density: str = "medium"
    recommendedLevel: int = Field(default=5, ge=1, le=50)
    existingWorldSummary: str = ""
    contentBudget: dict[str, int] = Field(default_factory=dict)
    language: str = "en"


class OutdoorRegionGenerationResult(BaseModel):
    rawText: str
    parsedDraft: dict[str, Any] | None = None
    success: bool
    errorMessage: str | None = None
    llmGenerated: bool = True
    metadata: LLMContentMetadata
