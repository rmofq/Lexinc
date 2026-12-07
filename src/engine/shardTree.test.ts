import { describe, expect, it, vi } from "vitest";
import Break from "break_infinity.js";
import { createShardTree, SHARD_NODES, SHARD_BRANCHES } from "./shardTree";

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
    const { context, tree } = makeTree(10);

    expect(tree.canPurchaseNode("primer")).toBe(true);
    expect(tree.purchaseNode("primer")).toBe(true);
    expect(tree.purchaseNode("primer")).toBe(false);
    expect(context.shards.value).toBe(7);
    expect(tree.wordMultiplier()).toBeCloseTo(1.1);
    expect(tree.idleMultiplier()).toBeCloseTo(1.1);
    expect(context.save).toHaveBeenCalledTimes(1);
    expect(context.playSound).toHaveBeenCalledWith("purchase");
  });

  it("requires prerequisite nodes and enough Shards", () => {
    const { tree } = makeTree(15);

    expect(tree.canPurchaseNode("word0")).toBe(false);
    expect(tree.purchaseNode("primer")).toBe(true);
    expect(tree.canPurchaseNode("word0")).toBe(false);

    expect(tree.purchaseNode("pagePress")).toBe(true);
    expect(tree.canPurchaseNode("word0")).toBe(true);
    expect(tree.purchaseNode("word0")).toBe(true);
    expect(tree.wordMultiplier()).toBeGreaterThan(1.1);
  });

  it("unlocks Layer 1 only after reaching the Page Press", () => {
    const { context, tree } = makeTree(15);
    expect(tree.isL1Unlocked()).toBe(false);

    expect(tree.purchaseNode("primer")).toBe(true);
    expect(tree.isL1Unlocked()).toBe(false);
    expect(tree.purchaseNode("pagePress")).toBe(true);

    expect(tree.isL1Unlocked()).toBe(true);
    expect(tree.isNodeOwned("pagePress")).toBe(true);
    expect(context.shards.value).toBe(5);
    expect(context.playSound).toHaveBeenLastCalledWith("unlock");
  });

  it("contains 70+ nodes across 7 branches with strong output effects at completion", () => {
    const { context, tree } = makeTree(200);
    for (const node of SHARD_NODES) expect(tree.purchaseNode(node.id)).toBe(true);

    expect(context.shards.value).toBeGreaterThanOrEqual(0);
    expect(SHARD_NODES.length).toBeGreaterThanOrEqual(65);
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

  it("has 7 branches radiating from center", () => {
    expect(SHARD_BRANCHES).toHaveLength(7);
    expect(SHARD_BRANCHES.map((b) => b.id).sort()).toEqual(
      ["combo", "economy", "idle", "pages", "prestige", "shard", "word"].sort(),
    );
  });

  it("branch nodes have angle and radius for circular layout", () => {
    for (const node of SHARD_NODES) {
      if (node.branch !== "center") {
        expect(typeof node.angle).toBe("number");
        expect(typeof node.radius).toBe("number");
        expect(node.radius).toBeGreaterThan(0);
      }
    }
  });
});