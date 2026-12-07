// Upgrades and cost curves.
import { BALANCE } from "./balance";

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
  { id: "grid", name: "Grid Growth", desc: "Grow the active board", ...BALANCE.costs.grid },
  { id: "tileValue", name: "Tile Value", desc: "+1 base tile value", ...BALANCE.costs.tileValue },
  {
    id: "lengthMult",
    name: "Length Multiplier",
    desc: "+0.1 length exponent",
    ...BALANCE.costs.lengthMult,
  },
  { id: "reroll", name: "Free Re-roll", desc: "Re-roll board (cooldown)", ...BALANCE.costs.reroll },
  { id: "wildcard", name: "Wildcard Chance", desc: "+1% wildcard tiles", ...BALANCE.costs.wildcard },
  { id: "idleGrids", name: "Idle Grids", desc: "+1 mini-grid", ...BALANCE.costs.idleGrids },
  { id: "idleSpeed", name: "Idle Speed", desc: "Idle grids tick faster", ...BALANCE.costs.idleSpeed },
];
