#!/usr/bin/env python3
"""Generate src/data/modelCatalog.json — the static asset catalog for LLM map design.
Parsed from the source registries so it stays a real, committed reference file."""
import re, json, io

def rd(p): return io.open(p, encoding='utf-8').read()

# ── models (yokaiModelAssets.ts) ──────────────────────────────────────────
ts = rd('src/data/yokaiModelAssets.ts')
models = []
for m in re.finditer(r"asset\('([^']+)',\s*'([^']+)'", ts):
    models.append({'id': m.group(1), 'category': 'yokai', 'path': f'/models/yokais/{m.group(2)}', 'animations': ['idle', 'walk']})
for m in re.finditer(r"sa\('([^']+)',\s*'([^']+)',\s*'([^']+)',\s*'([^']+)'", ts):
    folder, cat, mid, file = m.groups()
    models.append({'id': mid, 'category': cat, 'path': f'/models/{folder}/{file}', 'animations': []})

counts = {}
for m in models:
    counts[m['category']] = counts.get(m['category'], 0) + 1

# ── scene model maps (sceneModelRegistry.ts) ───────────────────────────────
sr = rd('src/data/sceneModelRegistry.ts')
def parse_map(name):
    block = re.search(name + r"\s*:\s*Record<string,\s*string>\s*=\s*\{(.*?)\};", sr, re.S)
    d = {}
    if block:
        for k, v in re.findall(r"(\w+):\s*'([^']+)'", block.group(1)):
            d[k] = v
    return d
scene_maps = {k: parse_map(n) for k, n in [
    ('decor', 'DECOR_MODELS'), ('prop', 'PROP_MODELS'), ('building', 'BUILDING_MODELS'),
    ('landmark', 'LANDMARK_MODELS'), ('marker', 'MARKER_MODELS'), ('ground', 'GROUND_MODELS')]}
placeable_scene = sorted({v for d in scene_maps.values() for v in d.values()})

# ── yokai (yokaiDefinitions.ts + yokai.ts) ─────────────────────────────────
yokai = {}
for f in ['src/data/yokaiDefinitions.ts', 'src/data/yokai.ts']:
    t = rd(f)
    for m in re.finditer(r"id:\s*'([^']+)'[^}]*?commonEnglishName:\s*'([^']+)'", t, re.S):
        yokai.setdefault(m.group(1), m.group(2))
placeable_yokai = [{'id': k, 'name': v} for k, v in sorted(yokai.items())]

# ── areas (areas.ts) ───────────────────────────────────────────────────────
at = rd('src/data/areas.ts')
areas = []
for m in re.finditer(r"id:\s*'(area_[^']+)',\s*\n\s*name:\s*'([^']+)'", at):
    areas.append({'id': m.group(1), 'name': m.group(2)})

catalog = {
    'kind': 'lost-yokai-model-catalog',
    'version': 1,
    'note': 'Static catalog of every placeable model + object type for designing maps. Generated from the source registries (scripts/gen_model_catalog.py). The in-game Map panel also exports a live copy.',
    'readme': [
        'Use ONLY ids that appear in this file.',
        'Scenery: put a placeableSceneAssetIds id in a sceneModel object (params.assetId / model).',
        'Yokai: use a placeableYokai id for yokai/spawnYokai/encounter.',
        'Output a JSON object exactly like outputFormat.example (kind:"lost-yokai-map-export"); load it via the Map panel.',
    ],
    'coordinateSystem': 'Right-handed, Y up, ground y≈0, position=[x,y,z] metres; a zone spans roughly -40..40 on X and Z.',
    'totalModels': len(models),
    'modelCountsByCategory': counts,
    'palette': {
        'characterAndSceneModels': models,
        'sceneModelsByKind': scene_maps,
        'placeableSceneAssetIds': placeable_scene,
        'placeableYokai': placeable_yokai,
    },
    'enums': {
        'behaviorTypes': ['friendly', 'neutral', 'hostile', 'boss', 'companion', 'questGiver'],
        'triggerTypes': ['interactionPoint', 'explorationPoint', 'travelGate', 'zoneGate', 'randomEventTrigger', 'activityTrigger', 'battleTrigger', 'bossGate', 'hiddenYokaiTrigger', 'questBoard'],
    },
    'areas': areas,
    'objectTypes': {
        'npc': {'description': 'Talkable NPC.', 'model': 'a characterAndSceneModels id (optional)', 'params': ['name', 'role', 'color', 'dialogueTreeId?']},
        'yokai': {'description': 'A field yokai.', 'params': ['yokaiId (placeableYokai)', 'name?', 'behaviorType?', 'level?', 'color?']},
        'spawnYokai': {'description': 'A wandering spawn.', 'params': ['yokaiId', 'name?', 'behaviorType?', 'spawnChance?', 'color?']},
        'encounter': {'description': 'Hostile battle yokai.', 'params': ['yokaiId (=enemy)', 'level?']},
        'bossEncounter': {'description': 'Boss battle yokai.', 'params': ['yokaiId', 'level?']},
        'gate': {'description': 'Travel gate.', 'params': ['targetAreaId (areas id)', 'label?']},
        'explorationPoint': {'description': 'Investigate point.', 'params': ['label?', 'discoveryText?']},
        'restPoint': {'description': 'Rest spot.', 'params': ['label?']},
        'questBoard': {'description': 'Quest board.', 'params': ['label?']},
        'randomEvent': {'description': 'Proximity event.', 'params': ['label?']},
        'item': {'description': 'Pickup marker.', 'params': ['itemId?']},
        'sceneModel': {'description': 'GLB scenery set-piece.', 'model': 'a placeableSceneAssetIds id', 'params': ['assetId', 'rotation?', 'scale?']},
        'trigger': {'description': 'Raw editor trigger.', 'params': ['triggerType (enums.triggerTypes)', 'interactionLabel?', 'targetAreaId?']},
    },
    'outputFormat': {
        'note': 'Produce EXACTLY this shape. One entry in "areas" per area; each object needs a unique "code", a "type", "position" [x,y,z], optional "model"/"params".',
        'example': {
            'kind': 'lost-yokai-map-export', 'version': 1,
            'areas': [{'id': 'area_central_courtyard', 'objects': [
                {'code': 'tree_001', 'type': 'sceneModel', 'position': [8, 0, 6], 'model': 'decor_tree', 'params': {'assetId': 'decor_tree', 'scale': 1.2}},
                {'code': 'npc_001', 'type': 'npc', 'position': [-4, 0, 2], 'params': {'name': 'Mina', 'role': 'Researcher', 'color': '#8ecae6'}},
                {'code': 'yk_001', 'type': 'yokai', 'position': [3, 0, -5], 'params': {'yokaiId': 'yokai_noko_placeholder', 'behaviorType': 'friendly'}},
                {'code': 'gate_001', 'type': 'gate', 'position': [0, 0, 18], 'params': {'targetAreaId': 'area_school_entrance', 'label': 'To School Gate'}},
            ]}],
        },
    },
}

io.open('src/data/modelCatalog.json', 'w', encoding='utf-8').write(json.dumps(catalog, ensure_ascii=False, indent=2))
print('models', len(models), counts)
print('scene assets', len(placeable_scene), '| yokai', len(placeable_yokai), '| areas', len(areas))
