export interface LayerTheme {
  id: number;
  name: string;
  accent: string;
  tint: string;
}

export const LAYER_THEMES: readonly LayerTheme[] = [
  { id: 0, name: "Start", accent: "#6366f1", tint: "rgba(99, 102, 241, 0.16)" },
  { id: 1, name: "Publish", accent: "#f59e0b", tint: "rgba(245, 158, 11, 0.16)" },
  { id: 2, name: "Adventure", accent: "#ef4444", tint: "rgba(239, 68, 68, 0.16)" },
  { id: 3, name: "Library", accent: "#10b981", tint: "rgba(16, 185, 129, 0.16)" },
  { id: 4, name: "Tile Forge", accent: "#f97316", tint: "rgba(249, 115, 22, 0.16)" },
  { id: 5, name: "Multiverse", accent: "#a855f7", tint: "rgba(168, 85, 247, 0.16)" },
];

export function layerThemeFor(layer: number): LayerTheme {
  const n = Number.isFinite(layer) ? Math.floor(layer) : 0;
  const i = Math.min(LAYER_THEMES.length - 1, Math.max(0, n));
  return LAYER_THEMES[i] ?? LAYER_THEMES[0];
}
