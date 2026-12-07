<template>
  <article
    class="shard-node-card rounded-lg border p-2"
    :class="[
      node.unlocksL1 ? 'shard-node-gateway' : '',
      owned ? 'shard-node-owned' : canPurchase ? 'shard-node-ready' : 'shard-node-locked',
    ]"
  >
    <div class="flex items-start justify-between gap-2">
      <div class="flex items-center gap-1.5">
        <svg
          v-if="node.unlocksL1"
          class="shard-gateway-icon h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path d="M3 5.5c3.3-1.2 6.3-.7 9 1.1v13c-2.7-1.8-5.7-2.3-9-1.1v-13Z" />
          <path d="M21 5.5c-3.3-1.2-6.3-.7-9 1.1v13c2.7-1.8 5.7-2.3 9-1.1v-13Z" />
        </svg>
        <h5 class="font-semibold text-sm">
          {{ node.name }}
        </h5>
      </div>
      <span class="shard-node-status text-[10px] uppercase tracking-wide">
        {{ owned ? "Owned" : canPurchase ? "Ready" : "Locked" }}
      </span>
    </div>
    <p class="mt-1 text-xs text-slate-300">
      {{ node.description }}
    </p>
    <p
      v-if="requiresNames.length"
      class="mt-1 text-[11px] text-slate-500"
    >
      Requires {{ requiresNames.join(" + ") }}
    </p>
    <button
      v-if="!owned"
      class="mt-2 w-full rounded bg-violet-700 px-2 py-1 text-xs font-semibold hover:bg-violet-600 disabled:cursor-not-allowed disabled:opacity-40"
      :disabled="!canPurchase"
      @click="$emit('purchase')"
    >
      Unlock · {{ formatNumber(node.cost) }} Shards
    </button>
  </article>
</template>

<script setup lang="ts">
import type { ShardNodeDefinition } from "../engine/shardTree";
import { formatNumber } from "../formatNumber";

defineProps<{
  node: ShardNodeDefinition;
  owned: boolean;
  canPurchase: boolean;
  requiresNames: string[];
}>();

defineEmits<{ purchase: [] }>();
</script>

<style scoped>
.shard-node-card {
  min-width: 0;
}

.shard-node-owned {
  border-color: rgb(52 211 153 / 55%);
  background: rgb(6 78 59 / 35%);
}

.shard-node-ready {
  border-color: rgb(196 181 253 / 65%);
  background: rgb(76 29 149 / 25%);
}

.shard-node-locked {
  border-color: rgb(71 85 105 / 65%);
  background: rgb(15 23 42 / 80%);
}

.shard-node-status {
  color: rgb(196 181 253 / 80%);
}

.shard-node-gateway {
  border-color: rgb(245 158 11 / 65%);
  background: linear-gradient(135deg, rgb(120 53 15 / 50%), rgb(41 30 21 / 70%));
}

.shard-node-gateway h5,
.shard-gateway-icon {
  color: #fcd34d;
  stroke: #fcd34d;
  stroke-width: 1.5;
}
</style>
