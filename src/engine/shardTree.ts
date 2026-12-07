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
  angle: number;
  radius: number;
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
  centerAngle: number;
}

export const L1_GATEWAY_NODE = "pagePress";

const BRANCH_CONFIGS = [
  {
    id: "word",
    title: "Wordcraft",
    description: "Multiply L0 word scores.",
    color: "#8b5cf6",
    centerAngle: -Math.PI / 2,
    tiers: 12,
    baseCost: 2,
    costGrowth: 1.0,
    factors: [1.04, 1.04, 1.06, 1.06, 1.08, 1.08, 1.1, 1.1, 1.12, 1.12, 1.14, 1.14],
  },
  {
    id: "idle",
    title: "Idle Study",
    description: "Multiply idle-grid output.",
    color: "#06b6d4",
    centerAngle: 0,
    tiers: 12,
    baseCost: 2,
    costGrowth: 1.0,
    factors: [1.05, 1.05, 1.07, 1.07, 1.09, 1.09, 1.11, 1.11, 1.13, 1.13, 1.15, 1.15],
  },
  {
    id: "economy",
    title: "Efficient Workshop",
    description: "Reduce L0 point-upgrade costs.",
    color: "#f59e0b",
    centerAngle: Math.PI / 2,
    tiers: 12,
    baseCost: 3,
    costGrowth: 1.0,
    factors: [0.94, 0.94, 0.92, 0.92, 0.9, 0.9, 0.88, 0.88, 0.86, 0.86, 0.84, 0.84],
  },
  {
    id: "pages",
    title: "Printed Editions",
    description: "Multiply Pages gained on Publish.",
    color: "#ec4899",
    centerAngle: Math.PI,
    tiers: 12,
    baseCost: 2,
    costGrowth: 1.0,
    factors: [1.05, 1.05, 1.07, 1.07, 1.09, 1.09, 1.11, 1.11, 1.13, 1.13, 1.15, 1.15],
  },
  {
    id: "combo",
    title: "Chain Mastery",
    description: "Extend combo window and increase combo cap.",
    color: "#22c55e",
    centerAngle: -Math.PI * 0.75,
    tiers: 8,
    baseCost: 3,
    costGrowth: 1.0,
    factors: [1.02, 1.02, 1.03, 1.03, 1.04, 1.04, 1.05, 1.05],
  },
  {
    id: "shard",
    title: "Shard Resonance",
    description: "Increase Shard gain from all sources.",
    color: "#a855f7",
    centerAngle: Math.PI * 0.75,
    tiers: 8,
    baseCost: 3,
    costGrowth: 1.0,
    factors: [1.02, 1.02, 1.03, 1.03, 1.04, 1.04, 1.05, 1.05],
  },
  {
    id: "prestige",
    title: "Archive Depth",
    description: "Boost Publish threshold scaling and Pages per Publish.",
    color: "#f97316",
    centerAngle: -Math.PI * 0.25,
    tiers: 8,
    baseCost: 3,
    costGrowth: 1.0,
    factors: [1.03, 1.03, 1.04, 1.04, 1.05, 1.05, 1.06, 1.06],
  },
];

function createBranchNodes(config: typeof BRANCH_CONFIGS[0], startTier: number, parentId: string): ShardNodeDefinition[] {
  const nodes: ShardNodeDefinition[] = [];
  const angleStep = (Math.PI * 1.5) / config.tiers;
  const startAngle = config.centerAngle - Math.PI * 0.75;

  for (let i = 0; i < config.tiers; i++) {
    const tier = startTier + i;
    const angle = startAngle + i * angleStep;
    const radius = 100 + tier * 25;
    const cost = Math.ceil(config.baseCost * Math.pow(config.costGrowth, i));
    const previousId = i === 0 ? parentId : `${config.id}${tier - 1}`;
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
        desc = `L0 idle income x${factor.toFixed(2)}.`;
        break;
      case "economy":
        effect = { pointCostMultiplier: factor };
        desc = `L0 point-upgrade costs x${factor.toFixed(2)}.`;
        break;
      case "pages":
        effect = { pageYieldMultiplier: factor };
        desc = `Pages gained per Publish x${factor.toFixed(2)}.`;
        break;
      case "combo":
        effect = { wordMultiplier: factor };
        desc = `Combo cap +${((factor - 1) * 100).toFixed(0)}%, window +${Math.ceil(5 * (i + 1))}s.`;
        break;
      case "shard":
        effect = { wordMultiplier: factor };
        desc = `Shard gain x${factor.toFixed(2)}.`;
        break;
      case "prestige":
        effect = { pageYieldMultiplier: factor };
        desc = `Pages per Publish x${factor.toFixed(2)}, threshold growth -${((1 - factor) * 100).toFixed(1)}%.`;
        break;
    }

    nodes.push({
      id: `${config.id}${tier}`,
      name: `${config.title} ${tier + 1}`,
      cost,
      requires: [previousId],
      description: desc,
      branch: config.id,
      tier: tier + 1,
      angle,
      radius,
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
  angle: 0,
  radius: 0,
  wordMultiplier: 1.1,
  idleMultiplier: 1.1,
  unlocksL1: false,
};

const gatewayNode: ShardNodeDefinition = {
  id: L1_GATEWAY_NODE,
  name: "Page Press",
  cost: 7,
  requires: ["primer"],
  description: "Unlock Layer 1 Publish and its Pages upgrade loop.",
  branch: "center",
  tier: 1,
  angle: 0,
  radius: 50,
  unlocksL1: true,
};

const allBranchNodes: ShardNodeDefinition[] = [];
const branchDefs: ShardBranchDefinition[] = [];

for (const config of BRANCH_CONFIGS) {
  const branchNodes = createBranchNodes(config, 0, L1_GATEWAY_NODE);
  allBranchNodes.push(...branchNodes);
  branchDefs.push({
    id: config.id,
    title: config.title,
    description: config.description,
    nodeIds: branchNodes.map((n) => n.id),
    color: config.color,
    centerAngle: config.centerAngle,
  });
}

export const SHARD_BRANCHES = branchDefs;

export const SHARD_NODES: ShardNodeDefinition[] = [
  centerNode,
  gatewayNode,
  ...allBranchNodes,
];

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
    const node = SHARD_NODES.find((candidate) => candidate.id === id);
    if (!node || isNodeOwned(id) || ctx.shards.value < node.cost) return false;
    return node.requires.every((requiredId) => isNodeOwned(requiredId));
  }

  function purchaseNode(id: string): boolean {
    if (!canPurchaseNode(id)) return false;
    const node = SHARD_NODES.find((candidate) => candidate.id === id);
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
        const node = SHARD_NODES.find((n) => n.id === nodeId);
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
      const node = SHARD_NODES.find((n) => n.id === nodeId);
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