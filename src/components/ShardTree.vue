<template>
  <section class="shard-tree-panel rounded-lg border border-violet-800/70 bg-slate-950/60 p-3">
    <h3 class="text-base font-bold font-['Georgia',serif] text-violet-200">
      Shard Research
    </h3>
    <p class="mt-1 text-xs text-slate-400">
      Thirty persistent nodes scale L0 word output, idle income, upgrade affordability, and L1 Pages.
    </p>
    <p class="mt-2 text-sm font-semibold text-violet-100">
      Shards: {{ formatNumber(shards) }}
    </p>

    <div class="shard-gateway-tree mt-3">
      <template
        v-for="(row, rowIndex) in nodeRows"
        :key="rowIndex"
      >
        <div
          class="shard-node-row"
          :class="row.length === 1 ? 'shard-node-row-single' : ''"
        >
          <ShardNodeCard
            v-for="id in row"
            :key="id"
            :node="node(id)"
            :owned="isOwned(id)"
            :can-purchase="canPurchase(id)"
            :requires-names="requiresNames(id)"
            @purchase="buy(id)"
          />
        </div>
        <svg
          v-if="rowIndex < nodeRows.length - 1"
          class="shard-tree-connector"
          viewBox="0 0 300 32"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            v-if="connectorKinds[rowIndex] === 'split'"
            d="M150 0 V12 H75 V32 M150 12 H225 V32"
          />
          <path
            v-else
            d="M75 0 V12 H150 V32 M225 0 V12 H150"
          />
        </svg>
      </template>
    </div>
    <svg
      class="shard-branch-connector"
      viewBox="0 0 400 28"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M200 0 V10 M50 10 H350 M50 10 V28 M150 10 V28 M250 10 V28 M350 10 V28" />
    </svg>
    <div class="shard-branches">
      <section
        v-for="branch in branches"
        :key="branch.id"
        class="shard-branch rounded-lg border border-slate-700/70 bg-slate-950/60 p-2"
      >
        <h4 class="text-xs font-bold uppercase tracking-wide text-violet-200">
          {{ branch.title }}
        </h4>
        <p class="mb-2 text-[10px] text-slate-500">
          {{ branch.description }}
        </p>
        <div class="shard-branch-nodes">
          <template
            v-for="(id, nodeIndex) in branch.nodeIds"
            :key="id"
          >
            <ShardNodeCard
              :node="node(id)"
              :owned="isOwned(id)"
              :can-purchase="canPurchase(id)"
              :requires-names="requiresNames(id)"
              @purchase="buy(id)"
            />
            <span
              v-if="nodeIndex < branch.nodeIds.length - 1"
              class="shard-branch-link"
              aria-hidden="true"
            />
          </template>
        </div>
      </section>
    </div>

    <p
      v-if="l1Unlocked"
      class="mt-3 rounded bg-emerald-950/70 px-2 py-1 text-xs text-emerald-300"
    >
      Layer 1 is open. Publish for Pages, then spend Pages on upgrades that persist and accelerate future runs.
    </p>
    <p
      v-else
      class="mt-3 text-xs text-slate-500"
    >
      Complete the node path to unlock Publish and enter the Pages loop.
    </p>
  </section>
</template>

<script setup lang="ts">
import { storeToRefs } from "pinia";
import { useGame, SHARD_BRANCHES, SHARD_NODES } from "../engine/state";
import type { ShardNodeDefinition } from "../engine/shardTree";
import { formatNumber } from "../formatNumber";
import ShardNodeCard from "./ShardNodeCard.vue";

const game = useGame();
const nodeRows = [["primer"], ["word1", "idle1"], ["pagePress"]];
const connectorKinds = ["split", "join"];
const branches = SHARD_BRANCHES;
const nodesById = new Map(SHARD_NODES.map((node) => [node.id, node] as const));
const { shards, l1Unlocked } = storeToRefs(game);

function node(id: string): ShardNodeDefinition {
  return nodesById.get(id)!;
}

function isOwned(id: string) {
  return game.isShardNodeOwned(id);
}

function canPurchase(id: string) {
  return game.canPurchaseShardNode(id);
}

function requiresNames(id: string) {
  return node(id).requires.map((requiredId) => node(requiredId).name);
}

function buy(id: string) {
  game.buyShardNode(id);
}
</script>

<style scoped>
.shard-node-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

.shard-node-row-single .shard-node-card {
  grid-column: 1 / -1;
  justify-self: center;
  width: min(100%, 260px);
}

.shard-tree-connector {
  width: 100%;
  height: 32px;
  overflow: visible;
}

.shard-tree-connector path,
.shard-branch-connector path {
  fill: none;
  stroke: rgb(139 92 246 / 65%);
  stroke-width: 2;
  vector-effect: non-scaling-stroke;
}

.shard-branch-connector {
  display: block;
  width: 100%;
  height: 28px;
}

.shard-branches {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.5rem;
}

.shard-branch {
  min-width: 0;
}

.shard-branch-nodes {
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.shard-branch-link {
  align-self: center;
  height: 12px;
  border-left: 1px solid rgb(139 92 246 / 65%);
}

@media (max-width: 480px) {
  .shard-node-row {
    grid-template-columns: 1fr;
  }

  .shard-node-row-single .shard-node-card {
    grid-column: 1;
  }
}

@media (max-width: 900px) {
  .shard-branches {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .shard-branches {
    grid-template-columns: 1fr;
  }

  .shard-branch-connector {
    display: none;
  }
}
</style>
