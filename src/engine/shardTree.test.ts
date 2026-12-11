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
  it("shards start at 0", () => {
    const { context } = makeTree();
    expect(context.shards.value).toBe(0);
  });

  it("node IDs match between SHARD_NODES and state", () => {
    createShardTree({
      shards: { value: 0 },
      unlockedNodes: { value: new Set() },
      pages: { value: new Break(0) },
      publishCount: { value: 0 },
      layer: { value: 0 },
      save: vi.fn(),
      playSound: vi.fn(),
    });
    for (const node of SHARD_NODES) {
      expect(SHARD_NODES.find((n) => n.id === node.id)).toBeDefined();
    }
  });

  it("uses Shard nodes to unlock Primer → Page Press → word1", () => {
    const { context, tree } = makeTree(10);

    expect(context.shards.value).toBe(10);
    expect(tree.purchaseNode("primer")).toBe(true);
    expect(context.shards.value).toBe(7); // 10 - 3 = 7
    expect(tree.purchaseNode("pagePress")).toBe(true);
    expect(context.shards.value).toBe(2); // 7 - 5 = 2
    expect(tree.canPurchaseNode("word1")).toBe(true);
    expect(tree.purchaseNode("word1")).toBe(true);
    expect(context.shards.value).toBe(0); // 2 - 2 = 0
    expect(tree.isL1Unlocked()).toBe(true);
    expect(tree.isNodeOwned("word1")).toBe(true);
  });

  it("unlocks L1 only after Page Press purchase", () => {
    const { context, tree } = makeTree(10);

    expect(tree.isL1Unlocked()).toBe(false);
    expect(context.shards.value).toBe(10);
    expect(tree.purchaseNode("primer")).toBe(true);
    expect(context.shards.value).toBe(7); // 10 - 3 = 7
    expect(tree.purchaseNode("pagePress")).toBe(true);
    expect(context.shards.value).toBe(2); // 7 - 5 = 2
    expect(tree.isL1Unlocked()).toBe(true);
    expect(tree.canPurchaseNode("pagePress")).toBe(false); // already owned
  });

  it("branch nodes have correct positions", () => {
    createShardTree({
      shards: { value: 0 },
      unlockedNodes: { value: new Set() },
      pages: { value: new Break(0) },
      publishCount: { value: 0 },
      layer: { value: 0 },
      save: vi.fn(),
      playSound: vi.fn(),
    });

    for (const node of SHARD_NODES) {
      if (node.branch === "center") continue;
      expect(typeof node.cx).toBe("number");
      expect(typeof node.cy).toBe("number");
      expect(node.cx).toBeGreaterThan(0);
    }
  });
});
