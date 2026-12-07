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
}

export const L1_GATEWAY_NODE = "pagePress";

const BRANCH_COSTS = [1, 2, 2, 2, 2, 3, 3];
const WORD_FACTORS = [1.15, 1.15, 1.2, 1.2, 1.25, 1.25, 1.3];
const IDLE_FACTORS = [1.15, 1.15, 1.2, 1.2, 1.25, 1.25, 1.3];
const COST_FACTORS = [0.9, 0.9, 0.9, 0.9, 0.92, 0.92, 0.92];
const PAGE_FACTORS = [1.15, 1.15, 1.2, 1.2, 1.25, 1.25, 1.3];

type ShardNodeEffect = Pick<
  ShardNodeDefinition,
  "wordMultiplier" | "idleMultiplier" | "pointCostMultiplier" | "pageYieldMultiplier"
>;

function branchNodes(
  prefix: string,
  branch: string,
  title: string,
  costs: number[],
  firstTier: number,
  firstParent: string,
  effect: (tierIndex: number) => ShardNodeEffect,
): ShardNodeDefinition[] {
  return costs.map((cost, index) => {
    const tier = firstTier + index;
    const previousId = tier === firstTier ? firstParent : `${prefix}${tier - 1}`;
    return {
      id: `${prefix}${tier}`,
      name: `${title} ${tier}`,
      cost,
      requires: [previousId],
      description: branchDescription(effect(index)),
      branch,
      tier,
      ...effect(index),
      unlocksL1: false,
    };
  });
}

function branchDescription(effect: ShardNodeEffect): string {
  if (effect.wordMultiplier) return `L0 word points x${effect.wordMultiplier.toFixed(2)}.`;
  if (effect.idleMultiplier) return `L0 idle income x${effect.idleMultiplier.toFixed(2)}.`;
  if (effect.pointCostMultiplier)
    return `L0 point-upgrade costs x${effect.pointCostMultiplier.toFixed(2)}.`;
  if (effect.pageYieldMultiplier) return `Pages gained per Publish x${effect.pageYieldMultiplier.toFixed(2)}.`;
  return "Permanent progression bonus.";
}

const wordBranch = branchNodes(
  "word",
  "word",
  "Wordcraft",
  BRANCH_COSTS.slice(1),
  2,
  "word1",
  (index) => ({ wordMultiplier: WORD_FACTORS[index + 1] }),
);
const idleBranch = branchNodes(
  "idle",
  "idle",
  "Reading Room",
  BRANCH_COSTS.slice(1),
  2,
  "idle1",
  (index) => ({ idleMultiplier: IDLE_FACTORS[index + 1] }),
);
const costBranch = branchNodes(
  "economy",
  "economy",
  "Efficient Workshop",
  BRANCH_COSTS,
  1,
  L1_GATEWAY_NODE,
  (index) => ({ pointCostMultiplier: COST_FACTORS[index] }),
);
const pagesBranch = branchNodes(
  "pages",
  "pages",
  "Printed Editions",
  BRANCH_COSTS,
  1,
  L1_GATEWAY_NODE,
  (index) => ({ pageYieldMultiplier: PAGE_FACTORS[index] }),
);

export const SHARD_BRANCHES = [
  {
    id: "word",
    title: "Wordcraft",
    description: "Multiply L0 word scores.",
    nodeIds: wordBranch.map((node) => node.id),
  },
  {
    id: "idle",
    title: "Idle Study",
    description: "Multiply idle-grid output.",
    nodeIds: idleBranch.map((node) => node.id),
  },
  {
    id: "economy",
    title: "Efficient Workshop",
    description: "Reduce L0 point-upgrade costs.",
    nodeIds: costBranch.map((node) => node.id),
  },
  {
    id: "pages",
    title: "Printed Editions",
    description: "Multiply Pages gained on Publish.",
    nodeIds: pagesBranch.map((node) => node.id),
  },
] satisfies ShardBranchDefinition[];

export const SHARD_NODES: ShardNodeDefinition[] = [
  {
    id: "primer",
    name: "Primer",
    cost: 2,
    requires: [],
    description: "L0 word points x1.10.",
    branch: "gate",
    tier: 1,
    wordMultiplier: 1.1,
    unlocksL1: false,
  },
  {
    id: "word1",
    name: "Wordcraft 1",
    cost: BRANCH_COSTS[0],
    requires: ["primer"],
    description: `L0 word points x${WORD_FACTORS[0].toFixed(2)}.`,
    branch: "word",
    tier: 1,
    wordMultiplier: WORD_FACTORS[0],
    unlocksL1: false,
  },
  {
    id: "idle1",
    name: "Reading Room 1",
    cost: BRANCH_COSTS[0],
    requires: ["primer"],
    description: `L0 idle income x${IDLE_FACTORS[0].toFixed(2)}.`,
    branch: "idle",
    tier: 1,
    idleMultiplier: IDLE_FACTORS[0],
    unlocksL1: false,
  },
  {
    id: L1_GATEWAY_NODE,
    name: "Page Press",
    cost: 3,
    requires: ["word1", "idle1"],
    description: "Unlock Layer 1 Publish and its Pages upgrade loop.",
    branch: "gate",
    tier: 2,
    unlocksL1: true,
  },
  ...wordBranch,
  ...idleBranch,
  ...costBranch,
  ...pagesBranch,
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

  return {
    isL1Unlocked,
    isNodeOwned,
    canPurchaseNode,
    purchaseNode,
    wordMultiplier: () => multiplierFor("wordMultiplier"),
    idleMultiplier: () => multiplierFor("idleMultiplier"),
    pointCostMultiplier: () => multiplierFor("pointCostMultiplier"),
    pageYieldMultiplier: () => multiplierFor("pageYieldMultiplier"),
  };
}
