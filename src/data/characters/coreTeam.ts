import type { CharacterDefinition } from '../../types/character';

// Seed roster (generic / non-IP placeholders). editorPoliCharacterStore stores per-id OVERRIDES on top of these;
// the roster = CORE_TEAM ⊕ overrides. Authors extend the roster by editing this seed. Fork-local minimal seed.
export const CORE_TEAM: CharacterDefinition[] = [
  {
    id: 'hero', name: 'Hero', nameZhTW: '主角', role: 'protagonist',
    description: 'The player character.', sourceConfidence: 'GameAdaptation',
    homeAreaId: 'area_central_courtyard', color: '#38bdf8', dialogueTreeId: '',
    abilityType: 'speed_boost', abilityName: 'Dash', abilityDuration: 4, abilityStrength: 2, abilityCooldownSec: 6,
  },
  {
    id: 'ally', name: 'Ally', nameZhTW: '夥伴', role: 'support',
    description: 'A supporting character.', sourceConfidence: 'GameAdaptation',
    homeAreaId: 'area_central_courtyard', color: '#f59e0b', dialogueTreeId: '',
    abilityType: 'heal_aura', abilityName: 'Mend', abilityRadius: 10, abilityDuration: 3, abilityCooldownSec: 8,
  },
];
