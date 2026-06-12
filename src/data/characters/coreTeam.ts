import type { CharacterDefinition } from '../../types/character';

// Seed roster (generic / non-IP placeholders). editorPoliCharacterStore stores per-id OVERRIDES on top of these;
// the roster = CORE_TEAM ⊕ overrides. Authors extend the roster by editing this seed. Fork-local minimal seed.
export const CORE_TEAM: CharacterDefinition[] = [
  {
    id: 'hero', name: 'Hero', nameZhTW: '主角', role: 'protagonist',
    description: 'The player character.', sourceConfidence: 'GameAdaptation',
    homeAreaId: 'area_central_courtyard', color: '#38bdf8', dialogueTreeId: '',
    abilityType: 'speed_boost', abilityName: 'Dash', abilityDuration: 4, abilityStrength: 2, abilityCooldownSec: 6,
    // Phase 8a — example supers so keys 3/4/5 fire the SuperAbilityFx (visual only; no overworld damage sink).
    supers: [
      { id: 'hero_nova', name: 'Spirit Nova', kind: 'nova', color: '#38bdf8', damage: 0, radius: 9, cooldownSec: 6, duration: 0.9 },
      { id: 'hero_beam', name: 'Light Beam', kind: 'beam', color: '#22d3ee', damage: 0, range: 16, cooldownSec: 7, duration: 0.7 },
      { id: 'hero_dash', name: 'Comet Dash', kind: 'dash', color: '#a78bfa', damage: 0, range: 12, cooldownSec: 5, duration: 0.4 },
    ],
  },
  {
    id: 'ally', name: 'Ally', nameZhTW: '夥伴', role: 'support',
    description: 'A supporting character.', sourceConfidence: 'GameAdaptation',
    homeAreaId: 'area_central_courtyard', color: '#f59e0b', dialogueTreeId: '',
    abilityType: 'heal_aura', abilityName: 'Mend', abilityRadius: 10, abilityDuration: 3, abilityCooldownSec: 8,
    supers: [
      { id: 'ally_spin', name: 'Whirl Guard', kind: 'spin', color: '#f59e0b', damage: 0, radius: 7, cooldownSec: 6, duration: 0.9 },
      { id: 'ally_boomerang', name: 'Star Boomerang', kind: 'boomerang', color: '#fbbf24', damage: 0, range: 14, cooldownSec: 7 },
      { id: 'ally_orb', name: 'Glow Orb', kind: 'orb', color: '#fde047', damage: 0, radius: 10, cooldownSec: 6 },
    ],
  },
];
