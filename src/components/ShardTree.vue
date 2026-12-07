<template>
  <section class="shard-tree-panel rounded-lg border border-violet-800/70 bg-slate-950/60 p-3">
    <h3 class="text-base font-bold font-['Georgia',serif] text-violet-200">
      Shard Research
    </h3>
    <p class="mt-1 text-xs text-slate-400">
      Persistent nodes scale L0 word output, idle income, upgrade affordability, combo power, Shard gain, and L1 Pages.
      {{ ownedCount }}/{{ totalNodes }} unlocked · {{ formatNumber(shards) }} Shards
    </p>

    <div class="shard-tree-canvas mt-4 relative" ref="canvasRef" @mousemove="onMouseMove" @mouseleave="onMouseLeave">
      <svg class="w-full h-full" viewBox="-300 -300 600 600" preserveAspectRatio="xMidYMid meet">
        <defs>
          <marker
            id="arrowhead-violet"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#8b5cf6" />
          </marker>
          <marker
            id="arrowhead-cyan"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#06b6d4" />
          </marker>
          <marker
            id="arrowhead-amber"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#f59e0b" />
          </marker>
          <marker
            id="arrowhead-pink"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#ec4899" />
          </marker>
          <marker
            id="arrowhead-green"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#22c55e" />
          </marker>
          <marker
            id="arrowhead-purple"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#a855f7" />
          </marker>
          <marker
            id="arrowhead-orange"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#f97316" />
          </marker>
        </defs>

        <g v-for="branch in branches" :key="branch.id" class="shard-branch-group">
          <path
            v-for="(nodeId, idx) in getVisibleNodes(branch.id)"
            :key="nodeId"
            :d="getConnectorPath(nodeId, branch.id, idx)"
            :stroke="branch.color"
            :marker-end="getMarkerId(branch.color)"
            stroke-width="2"
            fill="none"
            opacity="0.5"
          />

          <g
            v-for="nodeId in getVisibleNodes(branch.id)"
            :key="nodeId"
            :transform="getNodeTransform(nodeId)"
            class="shard-node-group"
            @click="onNodeClick(nodeId)"
            @mouseenter="hoveredNode = nodeId"
            @mouseleave="hoveredNode = null"
          >
            <circle
              :r="getNodeRadius(nodeId)"
              :fill="getNodeFill(nodeId)"
              :stroke="getNodeStroke(nodeId)"
              stroke-width="2"
              :filter="isOwned(nodeId) ? 'drop-shadow(0 0 6px ' + getBranchColor(nodeId) + ')' : ''"
              class="shard-node-circle"
            />
            <text
              v-if="getNodeRadius(nodeId) >= 14"
              text-anchor="middle"
              dominant-baseline="middle"
              :fill="isOwned(nodeId) ? '#ffffff' : '#e0e0e0'"
              font-size="10"
              font-weight="600"
            >
              {{ node(nodeId).name.split(" ").pop() }}
            </text>
          </g>
        </g>

        <g class="shard-center-group">
          <circle
            r="28"
            :fill="isOwned('primer') ? '#8b5cf6' : '#1e293b'"
            :stroke="isOwned('primer') ? '#a855f7' : '#475569'"
            stroke-width="3"
            :filter="isOwned('primer') ? 'drop-shadow(0 0 8px #8b5cf6)' : ''"
            class="shard-center-circle"
            @click="onNodeClick('primer')"
            @mouseenter="hoveredNode = 'primer'"
            @mouseleave="hoveredNode = null"
          />
          <text text-anchor="middle" dominant-baseline="middle" fill="#ffffff" font-size="11" font-weight="700">
            ★
          </text>
        </g>

        <g v-if="!isOwned('pagePress')" class="shard-gateway-group">
          <circle
            r="22"
            :cx="gatewayX"
            :cy="gatewayY"
            :fill="canPurchase('pagePress') ? '#f59e0b' : '#374151'"
            :stroke="canPurchase('pagePress') ? '#fbbf24' : '#6b7280'"
            stroke-width="2"
            class="shard-gateway-circle"
            @click="onNodeClick('pagePress')"
            @mouseenter="hoveredNode = 'pagePress'"
            @mouseleave="hoveredNode = null"
          />
          <text :x="gatewayX" :y="gatewayY" text-anchor="middle" dominant-baseline="middle" fill="#ffffff" font-size="9" font-weight="700">
            📖
          </text>
        </g>

        <g v-if="isOwned('pagePress')" class="shard-gateway-group">
          <circle
            r="22"
            :cx="gatewayX"
            :cy="gatewayY"
            fill="#f59e0b"
            stroke="#fbbf24"
            stroke-width="3"
            filter="drop-shadow(0 0 8px #f59e0b)"
            class="shard-gateway-circle"
          />
          <text :x="gatewayX" :y="gatewayY" text-anchor="middle" dominant-baseline="middle" fill="#ffffff" font-size="9" font-weight="700">
            ✓
          </text>
        </g>
      </svg>

      <div
        v-if="hoveredNode"
        class="shard-tooltip"
        :style="tooltipStyle"
      >
        <div class="tooltip-title">{{ node(hoveredNode).name }}</div>
        <div class="tooltip-desc">{{ node(hoveredNode).description }}</div>
        <div v-if="!isOwned(hoveredNode) && requiresNames(hoveredNode).length" class="tooltip-reqs">
          Requires: {{ requiresNames(hoveredNode).join(" + ") }}
        </div>
        <div v-if="!isOwned(hoveredNode)" class="tooltip-cost">
          Cost: {{ formatNumber(node(hoveredNode).cost) }} Shards
          <span v-if="canPurchase(hoveredNode)" class="tooltip-ready"> · Ready</span>
          <span v-else class="tooltip-locked"> · Locked</span>
        </div>
        <div v-if="isOwned(hoveredNode)" class="tooltip-owned">Owned</div>
      </div>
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
import { ref, computed } from "vue";
import { storeToRefs } from "pinia";
import { useGame, SHARD_BRANCHES, SHARD_NODES } from "../engine/state";
import type { ShardNodeDefinition, ShardBranchDefinition } from "../engine/shardTree";
import { formatNumber } from "../formatNumber";

const game = useGame();
const canvasRef = ref<HTMLElement | null>(null);
const hoveredNode = ref<string | null>(null);
const tooltipStyle = ref({ top: "0px", left: "0px" });

const branches = SHARD_BRANCHES as ShardBranchDefinition[];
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

function onNodeClick(id: string) {
  if (canPurchase(id)) {
    game.buyShardNode(id);
  }
}

function onMouseMove(e: MouseEvent) {
  if (!canvasRef.value) return;
  const rect = canvasRef.value.getBoundingClientRect();
  tooltipStyle.value = {
    top: `${e.clientY - rect.top + 12}px`,
    left: `${e.clientX - rect.left + 12}px`,
  };
}

function onMouseLeave() {
  hoveredNode.value = null;
}

function getVisibleNodes(branchId: string): string[] {
  return game.getVisibleNodes?.(branchId) ?? [];
}

function getNodeTransform(nodeId: string): string {
  const n = node(nodeId);
  return `translate(${n.radius * Math.cos(n.angle)}, ${n.radius * Math.sin(n.angle)})`;
}

function getNodeRadius(nodeId: string): number {
  const n = node(nodeId);
  if (n.branch === "center") return n.id === "primer" ? 28 : 22;
  const base = 12;
  const owned = isOwned(nodeId);
  const purchasable = canPurchase(nodeId);
  return base + (owned ? 4 : 0) + (purchasable && !owned ? 2 : 0);
}

function getBranchColor(nodeId: string): string {
  const n = node(nodeId);
  const branch = branches.find((b) => b.id === n.branch);
  return branch?.color ?? "#8b5cf6";
}

function getNodeFill(nodeId: string): string {
  const owned = isOwned(nodeId);
  const purchasable = canPurchase(nodeId);
  const color = getBranchColor(nodeId);

  if (owned) return color;
  if (purchasable) return color + "80";
  return "#1e293b";
}

function getNodeStroke(nodeId: string): string {
  const owned = isOwned(nodeId);
  const purchasable = canPurchase(nodeId);
  const color = getBranchColor(nodeId);

  if (owned) return lightenColor(color, 40);
  if (purchasable) return color;
  return "#475569";
}

function lightenColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = Math.min(255, Math.floor((num >> 16) + (255 - (num >> 16)) * (percent / 100)));
  const g = Math.min(255, Math.floor(((num >> 8) & 0x00ff) + (255 - ((num >> 8) & 0x00ff)) * (percent / 100)));
  const b = Math.min(255, Math.floor((num & 0x0000ff) + (255 - (num & 0x0000ff)) * (percent / 100)));
  return `rgb(${r} ${g} ${b})`;
}

function getMarkerId(color: string): string {
  const map: Record<string, string> = {
    "#8b5cf6": "url(#arrowhead-violet)",
    "#06b6d4": "url(#arrowhead-cyan)",
    "#f59e0b": "url(#arrowhead-amber)",
    "#ec4899": "url(#arrowhead-pink)",
    "#22c55e": "url(#arrowhead-green)",
    "#a855f7": "url(#arrowhead-purple)",
    "#f97316": "url(#arrowhead-orange)",
  };
  return map[color] ?? "url(#arrowhead-violet)";
}

function getConnectorPath(nodeId: string, branchId: string, idx: number): string {
  const n = node(nodeId);
  const branch = branches.find((b) => b.id === branchId);
  if (!branch) return "";

  if (idx === 0) {
    const cx = gatewayX;
    const cy = gatewayY;
    return `M${cx} ${cy} L${n.radius * Math.cos(n.angle)} ${n.radius * Math.sin(n.angle)}`;
  }

  const prevId = branch.nodeIds[idx - 1];
  const prev = node(prevId);
  return `M${prev.radius * Math.cos(prev.angle)} ${prev.radius * Math.sin(prev.angle)} L${n.radius * Math.cos(n.angle)} ${n.radius * Math.sin(n.angle)}`;
}

const gatewayX = 50;
const gatewayY = 0;

const ownedCount = computed(() => game.shardNodes.size);
const totalNodes = SHARD_NODES.length;
</script>

<style scoped>
.shard-tree-panel {
  min-height: 500px;
}

.shard-tree-canvas {
  width: 100%;
  aspect-ratio: 1;
  min-height: 400px;
  overflow: hidden;
  border-radius: 0.5rem;
  background: radial-gradient(ellipse at center, rgb(15 23 42 / 80%), rgb(2 6 23 / 95%));
  border: 1px solid rgb(139 92 246 / 20%);
}

.shard-node-group {
  cursor: pointer;
  transition: transform 0.15s ease, filter 0.15s ease;
}

.shard-node-group:hover {
  transform: scale(1.15);
  z-index: 10;
}

.shard-node-circle {
  transition: fill 0.2s ease, stroke 0.2s ease, r 0.2s ease;
}

.shard-center-group {
  cursor: pointer;
}

.shard-center-circle {
  transition: fill 0.2s ease, stroke 0.2s ease, filter 0.2s ease;
}

.shard-center-group:hover .shard-center-circle {
  filter: drop-shadow(0 0 10px #8b5cf6);
}

.shard-gateway-group {
  cursor: pointer;
}

.shard-gateway-circle {
  transition: fill 0.2s ease, stroke 0.2s ease, filter 0.2s ease;
}

.shard-gateway-group:hover .shard-gateway-circle {
  filter: drop-shadow(0 0 8px #f59e0b);
}

.shard-tooltip {
  position: absolute;
  pointer-events: none;
  z-index: 100;
  min-width: 180px;
  max-width: 280px;
  background: rgb(15 23 42 / 98%);
  border: 1px solid rgb(139 92 246 / 50%);
  border-radius: 0.5rem;
  padding: 0.5rem 0.75rem;
  font-size: 11px;
  line-height: 1.4;
  box-shadow: 0 8px 24px rgb(0 0 0 / 50%), 0 0 0 1px rgb(139 92 246 / 20%);
  animation: tooltip-fade 0.1s ease-out;
}

@keyframes tooltip-fade {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.tooltip-title {
  font-weight: 700;
  color: #fcd34d;
  margin-bottom: 0.25rem;
}

.tooltip-desc {
  color: #cbd5e1;
  margin-bottom: 0.25rem;
}

.tooltip-reqs {
  color: #94a3b8;
  font-size: 10px;
  margin-bottom: 0.25rem;
}

.tooltip-cost {
  color: #a855f7;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.tooltip-ready {
  color: #22c55e;
}

.tooltip-locked {
  color: #ef4444;
 }

.tooltip-owned {
  color: #22c55e;
  font-weight: 600;
}

@media (max-width: 640px) {
  .shard-tree-canvas {
    min-height: 350px;
  }

  .shard-tooltip {
    font-size: 10px;
    min-width: 160px;
  }
}
</style>