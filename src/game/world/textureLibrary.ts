// Phase 98b-2 — auto-discovered ground texture library. Every image in src/assets/textures/ is picked
// up at build time (no manual registry, no script) and grouped into PBR "sets" by filename suffix, so
// the in-editor picker can show thumbnails and one click fills albedo+normal+roughness+ao. The area's
// Environment override stores the stable KEY (path under src/assets/textures/); resolveTextureUrl maps
// it to the Vite-hashed URL at load time, and still passes through literal URLs (public/ paths, remote).

const ROOT = '/src/assets/textures/';

const MODULES = import.meta.glob('/src/assets/textures/**/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

export type TextureRole = 'albedo' | 'normal' | 'roughness' | 'ao' | 'height' | 'metalness' | 'other';

const ROLE_SUFFIXES: [TextureRole, string[]][] = [
  ['albedo', ['albedo', 'diffuse', 'diff', 'basecolor', 'color', 'col', 'base']],
  ['normal', ['normalgl', 'normal', 'nrm', 'nor', 'norm']],
  ['roughness', ['roughness', 'rough', 'rgh']],
  ['ao', ['ambientocclusion', 'occlusion', 'occ', 'ao']],
  ['height', ['displacement', 'height', 'disp']],
  ['metalness', ['metalness', 'metallic', 'metal', 'met']],
];
const RES_TOKENS = new Set(['1k', '2k', '4k', '8k', '512', '1024', '2048', '4096']);

export interface TextureEntry {
  key: string;       // path under src/assets/textures/ (stable, persisted)
  fileName: string;
  url: string;       // Vite-hashed runtime URL
  role: TextureRole;
  setBase: string;   // grouping id (dir + base name without role/resolution tokens)
}

export interface TextureSet {
  id: string;
  label: string;
  albedoKey?: string;
  normalKey?: string;
  roughnessKey?: string;
  aoKey?: string;
  heightKey?: string;
  metalnessKey?: string;
  thumbUrl: string;
}

function detectRole(stem: string): { role: TextureRole; tokens: string[] } {
  const tokens = stem.toLowerCase().split(/[_\-.\s]+/).filter(Boolean);
  for (let i = tokens.length - 1; i >= 0; i--) {
    for (const [role, suffixes] of ROLE_SUFFIXES) {
      if (suffixes.includes(tokens[i])) return { role, tokens: tokens.filter((_, j) => j !== i) };
    }
  }
  return { role: 'other', tokens };
}

export const TEXTURE_ENTRIES: TextureEntry[] = Object.entries(MODULES).map(([abs, url]) => {
  const key = abs.startsWith(ROOT) ? abs.slice(ROOT.length) : abs;
  const slash = key.lastIndexOf('/');
  const dir = slash >= 0 ? key.slice(0, slash + 1) : '';
  const fileName = slash >= 0 ? key.slice(slash + 1) : key;
  const stem = fileName.replace(/\.[^.]+$/, '');
  const { role, tokens } = detectRole(stem);
  const baseTokens = tokens.filter((t) => !RES_TOKENS.has(t));
  const setBase = `${dir}${baseTokens.join('_') || stem.toLowerCase()}`;
  return { key, fileName, url, role, setBase };
});

export const keyToUrl: Map<string, string> = new Map(TEXTURE_ENTRIES.map((e) => [e.key, e.url]));

const ROLE_FIELD: Record<TextureRole, keyof TextureSet | null> = {
  albedo: 'albedoKey',
  normal: 'normalKey',
  roughness: 'roughnessKey',
  ao: 'aoKey',
  height: 'heightKey',
  metalness: 'metalnessKey',
  other: null,
};

export const TEXTURE_SETS: TextureSet[] = (() => {
  const byBase = new Map<string, TextureSet>();
  for (const e of TEXTURE_ENTRIES) {
    let set = byBase.get(e.setBase);
    if (!set) {
      const label = (e.setBase.split('/').pop() || e.setBase).replace(/_/g, ' ');
      set = { id: e.setBase, label, thumbUrl: e.url };
      byBase.set(e.setBase, set);
    }
    const field = ROLE_FIELD[e.role];
    if (field) (set[field] as string) = e.key;
    // Prefer the albedo image as the thumbnail.
    if (e.role === 'albedo') set.thumbUrl = e.url;
  }
  return [...byBase.values()].sort((a, b) => a.label.localeCompare(b.label));
})();

// Resolve a stored value (library key OR literal URL) to a loadable URL, or undefined.
export function resolveTextureUrl(value?: string): string | undefined {
  if (!value) return undefined;
  const mapped = keyToUrl.get(value);
  if (mapped) return mapped;
  if (value.startsWith('/') || value.startsWith('http') || value.includes('.')) return value;
  return undefined;
}
