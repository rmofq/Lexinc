// Upgrades and cost curves.
import { ref } from "vue";

export interface Upgrade {
  id: string;
  name: string;
  desc: string;
  cost: () => number;
  buy: () => void;
  level: () => number;
  maxLevel?: number;
}

// Simple cost: base * growth^level
export function costCurve(base: number, growth: number, level: number): number {
  return Math.floor(base * Math.pow(growth, level));
}

export const UPGRADE_DEFS = [
  { id: "grid", name: "Grid Growth", desc: "Grow the active board", base: 10, growth: 2.5 },
  { id: "tileValue", name: "Tile Value", desc: "+1 base tile value", base: 25, growth: 3 },
  {
    id: "lengthMult",
    name: "Length Multiplier",
    desc: "+0.1 length exponent",
    base: 50,
    growth: 4,
  },
  { id: "reroll", name: "Free Re-roll", desc: "Re-roll board (cooldown)", base: 100, growth: 5 },
  { id: "wildcard", name: "Wildcard Chance", desc: "+1% wildcard tiles", base: 200, growth: 6 },
  { id: "idleGrids", name: "Idle Grids", desc: "+1 mini-grid", base: 50, growth: 2 },
  { id: "idleSpeed", name: "Idle Speed", desc: "Idle grids tick faster", base: 75, growth: 2.5 },
];
