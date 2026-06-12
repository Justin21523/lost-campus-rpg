import type { ToolDefinition } from '../../types/tool';

// Seed tools. Empty by default — authors create tools in Edit Mode (🛠 Tools tab). Persisted by editorToolStore;
// round-trips via the content registry (domain 'editorTool').
export const POLI_TOOLS: ToolDefinition[] = [];
