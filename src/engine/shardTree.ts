import Break from "break_infinity.js";
import type { SoundType } from "./sound";

export interface ShardNodeDefinition {
  id: string;
  name: string;
  cost: number;
  requires: string[];
  description: string;
  branch: string;
  tier: number;
  cx: number;
  cy: number;
  wordMultiplier?: number;
  idleMultiplier?: number;
  pointCostMultiplier?: number;
  pageYieldMultiplier?: number;
  unlocksL1: boolean;
}

export interface ShardBranchDefinition {
  id: string;
  title: string;
  description: string;
  nodeIds: string[];
  color: string;
  angle: number;
  labelX: number;
  labelY: number;
}

export const L1_GATEWAY_NODE = "pagePress";

const BRANCH_CONFIGS = [
  {
    id: "word",
    title: "Wordcraft",
    description: "Multiply L0 word scores.",
    color: "#8b5cf6",
    angle: 180,
    labelX: 110,
    labelY: 320,
    tiers: 12,
    baseCost: 2,
    costGrowth: 1.0,
    factors: [1.10, 1.11, 1.12, 1.13, 1.14, 1.15, 1.16, 1.17, 1.18, 1.19, 1.20, 1.21],
  },
  {
    id: "idle",
    title: "Idle Study",
    description: "Multiply idle-grid output.",
    color: "#06b6d4",
    angle: 231,
    labelX: 150,
    labelY: 490,
    tiers: 12,
    baseCost: 2,
    costGrowth: 1.0,
    factors: [1.08, 1.09, 1.10, 1.11, 1.12, 1.13, 1.14, 1.15, 1.16, 1.17, 1.18, 1.19],
  },
  {
    id: "economy",
    title: "Efficient Workshop",
    description: "Reduce L0 point-upgrade costs.",
    color: "#f59e0b",
    angle: 283,
    labelX: 370,
    labelY: 565,
    tiers: 12,
    baseCost: 3,
    costGrowth: 1.0,
    factors: [0.95, 0.945, 0.94, 0.935, 0.93, 0.925, 0.92, 0.915, 0.91, 0.905, 0.90, 0.895],
  },
  {
    id: "pages",
    title: "Printed Editions",
    description: "Multiply Pages gained on Publish.",
    color: "#ec4899",
    angle: 334,
    labelX: 630,
    labelY: 545,
    tiers: 12,
    baseCost: 2,
    costGrowth: 1.0,
    factors: [1.05, 1.06, 1.07, 1.08, 1.09, 1.10, 1.11, 1.12, 1.13, 1.14, 1.15, 1.16],
  },
  {
    id: "combo",
    title: "Chain Mastery",
    description: "Extend combo window and increase combo cap.",
    color: "#22c55e",
    angle: 26,
    labelX: 850,
    labelY: 340,
    tiers: 7,
    baseCost: 3,
    costGrowth: 1.0,
    factors: [1.02, 1.03, 1.04, 1.05, 1.06, 1.07, 1.08],
  },
  {
    id: "shard",
    title: "Shard Resonance",
    description: "Increase Shard gain from all sources.",
    color: "#a855f7",
    angle: 77,
    labelX: 840,
    labelY: 200,
    tiers: 6,
    baseCost: 3,
    costGrowth: 1.0,
    factors: [1.02, 1.03, 1.04, 1.05, 1.06, 1.07],
  },
  {
    id: "prestige",
    title: "Archive Depth",
    description: "Boost Publish threshold scaling and Pages per Publish.",
    color: "#f97316",
    angle: 128,
    labelX: 130,
    labelY: 200,
    tiers: 6,
    baseCost: 3,
    costGrowth: 1.0,
    factors: [1.06, 1.07, 1.08, 1.09, 1.10, 1.11],
  },
];

function createBranchNodes(config: typeof BRANCH_CONFIGS[0]): ShardNodeDefinition[] {
  const nodes: ShardNodeDefinition[] = [];
  const centerAngleRad = (config.angle * Math.PI) / 180;
  const sectorSpread = 14; // degrees each side of branch center

  for (let i = 0; i < config.tiers; i++) {
    const tier = i + 1;
    const radius = 80 + tier * 28;
    const fan = config.tiers > 1 ? ((i / (config.tiers - 1)) - 0.5) * sectorSpread * 2 : 0;
    const nodeAngleRad = centerAngleRad + (fan * Math.PI) / 180;
    const cx = Math.round(500 + Math.cos(nodeAngleRad) * radius);
    const cy = Math.round(300 + Math.sin(nodeAngleRad) * radius);
    const cost = Math.ceil(config.baseCost * Math.pow(config.costGrowth, i));
    const previousId = i === 0 ? L1_GATEWAY_NODE : `${config.id}${i}`;
    const factor = config.factors[i] ?? 1;

    let effect: Partial<ShardNodeDefinition> = {};
    let desc = "";

    switch (config.id) {
      case "word":
        effect = { wordMultiplier: factor };
        desc = `L0 word points x${factor.toFixed(2)}.`;
        break;
      case "idle":
        effect = { idleMultiplier: factor };
        desc = `Idle income x${factor.toFixed(2)}.`;
        break;
      case "economy":
        effect = { pointCostMultiplier: factor };
        desc = `Point costs x${factor.toFixed(2)}.`;
        break;
      case "pages":
        effect = { pageYieldMultiplier: factor };
        desc = `Pages gained per Publish x${factor.toFixed(2)}.`;
        break;
      case "combo":
        effect = { wordMultiplier: factor };
        desc = `Combo cap x${factor.toFixed(2)}.`;
        break;
      case "shard":
        effect = { wordMultiplier: factor };
        desc = `Shard gain x${factor.toFixed(2)}.`;
        break;
      case "prestige":
        effect = { pageYieldMultiplier: factor };
        desc = `Pages per Publish x${factor.toFixed(2)}.`;
        break;
    }

    nodes.push({
      id: `${config.id}${tier}`,
      name: `${config.title} ${tier}`,
      cost,
      requires: [previousId],
      description: desc,
      branch: config.id,
      tier,
      cx,
      cy,
      ...effect,
      unlocksL1: false,
    });
  }
  return nodes;
}

const centerNode: ShardNodeDefinition = {
  id: "primer",
  name: "Primer",
  cost: 3,
  requires: [],
  description: "L0 word points x1.10, idle income x1.10.",
  branch: "center",
  tier: 0,
  cx: 500,
  cy: 300,
  wordMultiplier: 1.1,
  idleMultiplier: 1.1,
  unlocksL1: false,
};

const gatewayNode: ShardNodeDefinition = {
  id: L1_GATEWAY_NODE,
  name: "Page Press",
  cost: 5,
  requires: ["primer"],
  description: "Unlock Layer 1 Publish.",
  branch: "center",
  tier: 1,
  cx: 500,
  cy: 300,
  unlocksL1: true,
};

const allBranchNodes: ShardNodeDefinition[] = [];
const branchDefs: ShardBranchDefinition[] = [];

for (const config of BRANCH_CONFIGS) {
  const branchNodes = createBranchNodes(config);
  allBranchNodes.push(...branchNodes);
  branchDefs.push({
    id: config.id,
    title: config.title,
    description: config.description,
    nodeIds: branchNodes.map((n) => n.id),
    color: config.color,
    angle: config.angle,
    labelX: config.labelX,
    labelY: config.labelY,
  });
}

export const SHARD_BRANCHES = branchDefs;

export const SHARD_BRANCH_LABELS = branchDefs.map((b) => ({
  id: b.id,
  title: b.title,
  x: b.labelX,
  y: b.labelY,
}));

export const SHARD_NODES: ShardNodeDefinition[] = [
  centerNode,
  gatewayNode,
  ...allBranchNodes,
];

export const nodesById = new Map(SHARD_NODES.map((node) => [node.id, node]));

interface ShardTreeContext {
  shards: { value: number };
  unlockedNodes: { value: Set<string> };
  pages: { value: Break };
  publishCount: { value: number };
  layer: { value: number };
  save: () => void;
  playSound: (type: SoundType) => void;
}

export function createShardTree(ctx: ShardTreeContext) {
  function isL1Unlocked(): boolean {
    return (
      ctx.unlockedNodes.value.has(L1_GATEWAY_NODE) ||
      ctx.layer.value >= 1 ||
      ctx.publishCount.value > 0 ||
      ctx.pages.value.gt(0)
    );
  }

  function isNodeOwned(id: string): boolean {
    return ctx.unlockedNodes.value.has(id) || (id === L1_GATEWAY_NODE && isL1Unlocked());
  }

  function canPurchaseNode(id: string): boolean {
    const node = nodesById.get(id);
    if (!node || isNodeOwned(id) || ctx.shards.value < node.cost) return false;
    return node.requires.every((requiredId) => isNodeOwned(requiredId));
  }

  function purchaseNode(id: string): boolean {
    if (!canPurchaseNode(id)) return false;
    const node = nodesById.get(id);
    if (!node) return false;
    ctx.shards.value -= node.cost;
    ctx.unlockedNodes.value.add(id);
    ctx.save();
    ctx.playSound(node.unlocksL1 ? "unlock" : "purchase");
    return true;
  }

  function multiplierFor(
    effect: "wordMultiplier" | "idleMultiplier" | "pointCostMultiplier" | "pageYieldMultiplier",
  ): number {
    return SHARD_NODES.reduce(
      (product, node) =>
        product * (ctx.unlockedNodes.value.has(node.id) ? (node[effect] ?? 1) : 1),
      1,
    );
  }

  function getFarthestTier(branchId: string): number {
    const branch = SHARD_BRANCHES.find((b) => b.id === branchId);
    if (!branch) return 0;
    let maxTier = 0;
    for (const nodeId of branch.nodeIds) {
      if (isNodeOwned(nodeId)) {
        const node = nodesById.get(nodeId);
        if (node && node.tier > maxTier) maxTier = node.tier;
      }
    }
    return maxTier;
  }

  function getVisibleNodes(branchId: string): string[] {
    const branch = SHARD_BRANCHES.find((b) => b.id === branchId);
    if (!branch) return [];
    const farthest = getFarthestTier(branchId);
    return branch.nodeIds.filter((nodeId) => {
      const node = nodesById.get(nodeId);
      return node && node.tier <= farthest + 2;
    });
  }

  return {
    isL1Unlocked,
    isNodeOwned,
    canPurchaseNode,
    purchaseNode,
    wordMultiplier: () => multiplierFor("wordMultiplier"),
    idleMultiplier: () => multiplierFor("idleMultiplier"),
    pointCostMultiplier: () => multiplierFor("pointCostMultiplier"),
    pageYieldMultiplier: () => multiplierFor("pageYieldMultiplier"),
    getFarthestTier,
    getVisibleNodes,
  };
}
