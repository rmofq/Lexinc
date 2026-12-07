import { describe, expect, it, vi } from "vitest";
import Break from "break_infinity.js";
import { createShardTree, SHARD_NODES } from "./shardTree";

function makeTree(shards = 0, pages = 0, publishCount = 0, layer = 0) {
  const context = {
    shards: { value: shards },
    unlockedNodes: { value: new Set<string>() },
    pages: { value: new Break(pages) },
    publishCount: { value: publishCount },
    layer: { value: layer },
    save: vi.fn(),
    playSound: vi.fn(),
  };
  return { context, tree: createShardTree(context) };
}

describe("Shard node tree", () => {
  it("spends Shards once and applies persistent L0 bonuses", () => {
    const { context, tree } = makeTree(2);

    expect(tree.canPurchaseNode("primer")).toBe(true);
    expect(tree.purchaseNode("primer")).toBe(true);
    expect(tree.purchaseNode("primer")).toBe(false);
    expect(context.shards.value).toBe(0);
    expect(tree.wordMultiplier()).toBeCloseTo(1.1);
    expect(context.save).toHaveBeenCalledTimes(1);
    expect(context.playSound).toHaveBeenCalledWith("purchase");
  });

  it("requires prerequisite nodes and enough Shards", () => {
    const { context, tree } = makeTree(2);

    expect(tree.canPurchaseNode("word1")).toBe(false);
    expect(tree.purchaseNode("primer")).toBe(true);
    expect(tree.canPurchaseNode("word1")).toBe(false);

    context.shards.value = 1;
    expect(tree.canPurchaseNode("word1")).toBe(true);
    expect(tree.purchaseNode("word1")).toBe(true);
    expect(tree.wordMultiplier()).toBeCloseTo(1.265);
  });

  it("unlocks Layer 1 only after the word and idle roots reach the Page Press", () => {
    const { context, tree } = makeTree(7);
    expect(tree.isL1Unlocked()).toBe(false);

    expect(tree.purchaseNode("primer")).toBe(true);
    expect(tree.purchaseNode("word1")).toBe(true);
    expect(tree.purchaseNode("idle1")).toBe(true);
    expect(tree.isL1Unlocked()).toBe(false);
    expect(tree.purchaseNode("pagePress")).toBe(true);

    expect(tree.isL1Unlocked()).toBe(true);
    expect(tree.isNodeOwned("pagePress")).toBe(true);
    expect(context.shards.value).toBe(0);
    expect(tree.wordMultiplier()).toBeCloseTo(1.265);
    expect(tree.idleMultiplier()).toBeCloseTo(1.15);
    expect(context.playSound).toHaveBeenLastCalledWith("unlock");
  });

  it("contains thirty nodes, with strong output and cost effects at completion", () => {
    const { context, tree } = makeTree(65);
    for (const node of SHARD_NODES) expect(tree.purchaseNode(node.id)).toBe(true);

    expect(context.shards.value).toBe(0);
    expect(SHARD_NODES).toHaveLength(30);
    expect(SHARD_NODES.reduce((total, node) => total + node.cost, 0)).toBe(65);
    expect(tree.wordMultiplier()).toBeGreaterThan(4);
    expect(tree.idleMultiplier()).toBeGreaterThan(3);
    expect(tree.pointCostMultiplier()).toBeLessThan(0.6);
    expect(tree.pageYieldMultiplier()).toBeGreaterThan(3);
  });

  it("preserves Layer 1 access for saves with existing Pages or publishes", () => {
    const withPages = makeTree(0, 1);
    expect(withPages.tree.isL1Unlocked()).toBe(true);
    expect(withPages.tree.isNodeOwned("pagePress")).toBe(true);
    expect(withPages.tree.purchaseNode("pagePress")).toBe(false);

    const withPublish = makeTree(0, 0, 1);
    expect(withPublish.tree.isL1Unlocked()).toBe(true);
  });

  it("defines only positive shard costs and valid prerequisites", () => {
    const nodeIds = new Set(SHARD_NODES.map((node) => node.id));
    expect(SHARD_NODES.every((node) => node.cost > 0)).toBe(true);
    expect(SHARD_NODES.every((node) => node.requires.every((id) => nodeIds.has(id)))).toBe(true);
  });
});
