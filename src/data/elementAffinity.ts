import type { YokaiTribe } from '../types/yokai';

// Element system — yokai have no dedicated element field, so we derive one from
// tribe. Drives attack colour, projectile shape, and type advantage (相剋).

export type ElementKind = 'fire' | 'water' | 'thunder' | 'ice' | 'nature' | 'light' | 'shadow' | 'royal' | 'neutral';
export type ProjectileShape = 'orb' | 'flame' | 'lightning' | 'crystal';

export const TRIBE_ELEMENT: Record<YokaiTribe, ElementKind> = {
  Brave: 'fire',
  Mysterious: 'water',
  Tough: 'thunder',
  Slippery: 'ice',
  Heartful: 'nature',
  Charming: 'light',
  Shady: 'shadow',
  Eerie: 'shadow',
  Enma: 'royal',
  Unknown: 'neutral',
};

export const ELEMENT_COLOR: Record<ElementKind, string> = {
  fire: '#fb923c',
  water: '#38bdf8',
  thunder: '#facc15',
  ice: '#22d3ee',
  nature: '#34d399',
  light: '#fcd34d',
  shadow: '#a78bfa',
  royal: '#fde047',
  neutral: '#e2e8f0',
};

export const ELEMENT_ICON: Record<ElementKind, string> = {
  fire: '🔥', water: '💧', thunder: '⚡', ice: '❄️', nature: '🌿',
  light: '✨', shadow: '🌑', royal: '👑', neutral: '⚪',
};

export const ELEMENT_LABEL: Record<ElementKind, string> = {
  fire: 'Fire', water: 'Water', thunder: 'Thunder', ice: 'Ice', nature: 'Nature',
  light: 'Light', shadow: 'Shadow', royal: 'Royal', neutral: 'Neutral',
};

export const ELEMENT_SHAPE: Record<ElementKind, ProjectileShape> = {
  fire: 'flame',
  thunder: 'lightning',
  ice: 'crystal',
  water: 'orb',
  nature: 'orb',
  light: 'orb',
  shadow: 'orb',
  royal: 'orb',
  neutral: 'orb',
};

// Attacker element → elements it is strong against (×ADVANTAGE_MULTIPLIER damage).
const STRONG_AGAINST: Record<ElementKind, ElementKind[]> = {
  fire: ['nature', 'ice'],
  water: ['fire'],
  thunder: ['water'],
  ice: ['nature'],
  nature: ['water'],
  light: ['shadow'],
  shadow: ['light'],
  royal: [],
  neutral: [],
};

export const ADVANTAGE_MULTIPLIER = 1.5;

export function elementOf(tribe?: YokaiTribe): ElementKind {
  return tribe ? TRIBE_ELEMENT[tribe] : 'neutral';
}

// Phase 98 — precise element wins over tribe derivation when a yokai declares one.
export function effectiveElement(element: ElementKind | undefined, tribe: YokaiTribe | undefined): ElementKind {
  return element ?? elementOf(tribe);
}
export function hasAdvantageEl(attacker: ElementKind, defender: ElementKind): boolean {
  return STRONG_AGAINST[attacker].includes(defender);
}
export function elementColor(tribe?: YokaiTribe): string {
  return ELEMENT_COLOR[elementOf(tribe)];
}
export function elementShape(tribe?: YokaiTribe): ProjectileShape {
  return ELEMENT_SHAPE[elementOf(tribe)];
}
export function elementIcon(tribe?: YokaiTribe): string {
  return ELEMENT_ICON[elementOf(tribe)];
}
export function elementLabel(tribe?: YokaiTribe): string {
  return ELEMENT_LABEL[elementOf(tribe)];
}
export function hasAdvantage(attacker?: YokaiTribe, defender?: YokaiTribe): boolean {
  return STRONG_AGAINST[elementOf(attacker)].includes(elementOf(defender));
}
