from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

import config
import llm_client as llm
import prompt_builder as pb
import validators as val
from schemas import (
    HealthResponse,
    DialogueGenerationRequest, DialogueGenerationResult,
    QuestDraftGenerationRequest, QuestDraftGenerationResult, QuestDraftData, QuestObjectiveDraft,
    EventNarrationRequest, EventNarrationResult,
    BattleDirectorRequest, BattleDirectorResult,
    ActivityDirectorRequest, ActivityDirectorResult,
    YokaiCodexGenerationRequest, YokaiCodexGenerationResult,
    DispatchReportGenerationRequest, DispatchReportGenerationResult,
    WorldPackGenerationRequest, WorldPackGenerationResult,
    IndoorLevelGenerationRequest, IndoorLevelGenerationResult,
    OutdoorRegionGenerationRequest, OutdoorRegionGenerationResult,
    CampaignPlanGenerationRequest, CampaignPlanGenerationResult,
    YokaiDesignRequest, YokaiDesignResult,
    DEFAULT_CONTENT_BUDGET, DEFAULT_INDOOR_BUDGET, DEFAULT_OUTDOOR_BUDGET,
    build_metadata,
)

app = FastAPI(title="Lost Yokai LLM Adapter", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)


@app.post("/api/llm/health", response_model=HealthResponse)
async def health():
    if config.LLM_MOCK_MODE:
        return HealthResponse(
            available=True,
            modelName="mock (LLM_MOCK_MODE=true)",
            serverUrl="mock://local",
            latencyMs=0.0,
        )
    available, latency, error = await llm.check_health()
    return HealthResponse(
        available=available,
        modelName=config.LLM_MODEL_NAME,
        serverUrl=config.LLM_BASE_URL,
        latencyMs=latency,
        error=error,
    )


@app.post("/api/llm/generate-dialogue", response_model=DialogueGenerationResult)
async def generate_dialogue(req: DialogueGenerationRequest):
    try:
        messages = pb.build_dialogue_messages(req)
        raw = await llm.chat_completion(messages, max_tokens=400)
        data = val.validate_dialogue_draft(raw)
        speaker = req.speakerName or req.npcName or req.speakerId or "Unknown"
        return DialogueGenerationResult(
            lines=data["lines"],
            suggestedEmotion=data["suggestedEmotion"],
            suggestedNextAction=data["suggestedNextAction"],
            speakerLabel=speaker,
            choice=data.get("choice"),
            metadata=build_metadata(config.LLM_MODEL_NAME),
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.post("/api/llm/generate-quest-draft", response_model=QuestDraftGenerationResult)
async def generate_quest_draft(req: QuestDraftGenerationRequest):
    try:
        messages = pb.build_quest_draft_messages(req)
        raw = await llm.chat_completion(messages, max_tokens=800)
        data = val.validate_quest_draft_v44(raw)
        drafts = [
            QuestDraftData(
                title=d["title"],
                description=d["description"],
                category=d["category"],
                startingNPCId=d["startingNPCId"],
                recommendedAreaId=d["recommendedAreaId"],
                objectives=[QuestObjectiveDraft(**o) for o in d["objectives"]],
                rewards=d["rewards"],
                relatedYokaiIds=d["relatedYokaiIds"],
                estimatedDifficulty=d["estimatedDifficulty"],
                requiredPlayerLevel=d["requiredPlayerLevel"],
                tags=d["tags"],
                proposedNewContent=d["proposedNewContent"],
            )
            for d in data["drafts"]
        ]
        return QuestDraftGenerationResult(
            drafts=drafts,
            validationPassed=data["validationPassed"],
            validationErrors=data["validationErrors"],
            metadata=build_metadata(config.LLM_MODEL_NAME),
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.post("/api/llm/generate-event-narration", response_model=EventNarrationResult)
async def generate_event_narration(req: EventNarrationRequest):
    try:
        messages = pb.build_event_narration_messages(req)
        raw = await llm.chat_completion(messages, max_tokens=300)
        data = val.validate_event_narration_v45(raw)
        return EventNarrationResult(
            narration=data["narration"],
            shortToastText=data["shortToastText"],
            eventLogText=data["eventLogText"],
            suggestedFollowUpHint=data["suggestedFollowUpHint"],
            metadata=build_metadata(config.LLM_MODEL_NAME),
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.post("/api/llm/generate-battle-director-suggestion", response_model=BattleDirectorResult)
async def generate_battle_director_suggestion(req: BattleDirectorRequest):
    try:
        messages = pb.build_battle_director_messages(req)
        raw = await llm.chat_completion(messages, max_tokens=350)
        data = val.validate_battle_director(raw)
        return BattleDirectorResult(**data, metadata=build_metadata(config.LLM_MODEL_NAME))
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.post("/api/llm/generate-activity-director-suggestion", response_model=ActivityDirectorResult)
async def generate_activity_director_suggestion(req: ActivityDirectorRequest):
    try:
        messages = pb.build_activity_director_messages(req)
        raw = await llm.chat_completion(messages, max_tokens=400)
        data = val.validate_activity_director(raw)
        return ActivityDirectorResult(**data, metadata=build_metadata(config.LLM_MODEL_NAME))
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.post("/api/llm/generate-yokai-codex", response_model=YokaiCodexGenerationResult)
async def generate_yokai_codex(req: YokaiCodexGenerationRequest):
    try:
        messages = pb.build_yokai_codex_messages(req)
        raw = await llm.chat_completion(messages, max_tokens=500)
        data = val.validate_yokai_codex_v46(raw)
        return YokaiCodexGenerationResult(
            **data,
            metadata=build_metadata(config.LLM_MODEL_NAME),
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.post("/api/llm/generate-dispatch-report", response_model=DispatchReportGenerationResult)
async def generate_dispatch_report(req: DispatchReportGenerationRequest):
    try:
        messages = pb.build_dispatch_report_messages(req)
        raw = await llm.chat_completion(messages, max_tokens=400)
        data = val.validate_dispatch_report_v47(raw)
        return DispatchReportGenerationResult(
            **data,
            metadata=build_metadata(config.LLM_MODEL_NAME),
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.post("/api/llm/generate-world-pack", response_model=WorldPackGenerationResult)
async def generate_world_pack(req: WorldPackGenerationRequest):
    from datetime import datetime, timezone
    meta = build_metadata(config.LLM_MODEL_NAME)
    budget = {**DEFAULT_CONTENT_BUDGET, **req.contentBudget}
    raw = ""
    try:
        messages = pb.build_world_pack_messages(req)
        raw = await llm.chat_completion(messages, max_tokens=2000)
        # Build GeneratedContentMetadata (different shape from LLMContentMetadata)
        gen_metadata = {
            "generatedBy": "local-llm-adapter",
            "modelName": config.LLM_MODEL_NAME,
            "promptVersion": config.PROMPT_VERSION,
            "generatedAt": datetime.now(timezone.utc).isoformat(),
            "source": "llm",
            "needsReview": True,
            "safetyNotes": [
                "All yokai are LLM-created stubs marked Speculative.",
                "No official assets referenced.",
                "Content must be reviewed before use.",
            ],
            "designIntent": req.designPrompt[:200],
        }
        parsed = val.validate_world_pack_v50(raw, gen_metadata, budget)
        return WorldPackGenerationResult(
            rawText=raw,
            parsedDraft=parsed,
            success=True,
            metadata=meta,
        )
    except Exception as exc:
        return WorldPackGenerationResult(
            rawText=raw,
            parsedDraft=None,
            success=False,
            errorMessage=str(exc)[:500],
            metadata=meta,
        )


@app.post("/api/llm/generate-indoor-level", response_model=IndoorLevelGenerationResult)
async def generate_indoor_level(req: IndoorLevelGenerationRequest):
    from datetime import datetime, timezone
    meta = build_metadata(config.LLM_MODEL_NAME)
    budget = {**DEFAULT_INDOOR_BUDGET, **req.contentBudget}
    raw = ""
    try:
        messages = pb.build_indoor_level_messages(req)
        raw = await llm.chat_completion(messages, max_tokens=2400)
        gen_metadata = {
            "generatedBy": "local-llm-adapter",
            "modelName": config.LLM_MODEL_NAME,
            "promptVersion": config.PROMPT_VERSION,
            "generatedAt": datetime.now(timezone.utc).isoformat(),
            "source": "llm",
            "needsReview": True,
            "safetyNotes": [
                "All yokai are LLM-created stubs marked Speculative.",
                "No official assets referenced.",
                "Indoor level must be reviewed before use.",
            ],
            "designIntent": req.designPrompt[:200],
        }
        parsed = val.validate_indoor_level(raw, gen_metadata, budget)
        return IndoorLevelGenerationResult(rawText=raw, parsedDraft=parsed, success=True, metadata=meta)
    except Exception as exc:
        return IndoorLevelGenerationResult(
            rawText=raw, parsedDraft=None, success=False, errorMessage=str(exc)[:500], metadata=meta,
        )


@app.post("/api/llm/generate-outdoor-region", response_model=OutdoorRegionGenerationResult)
async def generate_outdoor_region(req: OutdoorRegionGenerationRequest):
    from datetime import datetime, timezone
    meta = build_metadata(config.LLM_MODEL_NAME)
    budget = {**DEFAULT_OUTDOOR_BUDGET, **req.contentBudget}
    raw = ""
    try:
        messages = pb.build_outdoor_region_messages(req)
        raw = await llm.chat_completion(messages, max_tokens=2400)
        gen_metadata = {
            "generatedBy": "local-llm-adapter",
            "modelName": config.LLM_MODEL_NAME,
            "promptVersion": config.PROMPT_VERSION,
            "generatedAt": datetime.now(timezone.utc).isoformat(),
            "source": "llm",
            "needsReview": True,
            "safetyNotes": [
                "All yokai are LLM-created stubs marked Speculative.",
                "No official assets referenced.",
                "Outdoor region must be reviewed before use.",
            ],
            "designIntent": req.designPrompt[:200],
        }
        parsed = val.validate_outdoor_region(raw, gen_metadata, budget)
        return OutdoorRegionGenerationResult(rawText=raw, parsedDraft=parsed, success=True, metadata=meta)
    except Exception as exc:
        return OutdoorRegionGenerationResult(
            rawText=raw, parsedDraft=None, success=False, errorMessage=str(exc)[:500], metadata=meta,
        )


@app.post("/api/llm/suggest-campaign-plan", response_model=CampaignPlanGenerationResult)
async def suggest_campaign_plan(req: CampaignPlanGenerationRequest):
    meta = build_metadata(config.LLM_MODEL_NAME)
    raw = ""
    try:
        messages = pb.build_campaign_director_messages(req)
        raw = await llm.chat_completion(messages, max_tokens=700)
        parsed = val.validate_campaign_plan(raw)
        return CampaignPlanGenerationResult(rawText=raw, parsedPlan=parsed, success=True, metadata=meta)
    except Exception as exc:
        return CampaignPlanGenerationResult(
            rawText=raw, parsedPlan=None, success=False, errorMessage=str(exc)[:500], metadata=meta,
        )


@app.post("/api/llm/design-yokai", response_model=YokaiDesignResult)
async def design_yokai(req: YokaiDesignRequest):
    meta = build_metadata(config.LLM_MODEL_NAME)
    raw = ""
    try:
        messages = pb.build_yokai_designer_messages(req)
        raw = await llm.chat_completion(messages, max_tokens=700)
        allowed = {
            "skills": req.allowedSkillIds,
            "passives": req.allowedPassiveIds,
            "growth": req.growthProfileIds,
            "friendship": req.friendshipProfileIds,
            "dispatch": req.dispatchProfileIds,
            "models": req.modelAssetIds,
        }
        parsed = val.validate_yokai_design(raw, allowed, req.recommendedLevel)
        return YokaiDesignResult(rawText=raw, parsedYokai=parsed, success=True, metadata=meta)
    except Exception as exc:
        return YokaiDesignResult(
            rawText=raw, parsedYokai=None, success=False, errorMessage=str(exc)[:500], metadata=meta,
        )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=config.API_HOST, port=config.API_PORT, reload=True)
