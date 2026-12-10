<template>
  <section class="shard-tree-panel rounded-lg border border-violet-800/70 bg-slate-950/60 p-3">
    <h3 class="text-base font-bold font-['Georgia',serif] text-violet-200 flex items-center gap-2">
      <span class="text-xs opacity-70">SHARD</span>
      <span>Research</span>
      <div class="w-px h-6 bg-gradient-to-t from-violet-500 to-transparent mx-2" />
      <span class="text-xs text-amber-400 font-mono">{{ formatNumber(shards) }} ◈</span>
    </h3>
    <p class="mt-1 text-xs text-slate-400">
      Persistent nodes scale L0 word output, idle income, upgrade affordability, combo power, Shard gain, and L1 Pages.
      {{ ownedCount }}/{{ totalNodes }} unlocked
    </p>

    <div class="shard-tree-canvas mt-4 relative" ref="canvasRef" @mousemove="onMouseMove" @mouseleave="onMouseLeave">
      <svg class="w-full h-full" viewBox="-300 -300 600 600" preserveAspectRatio="xMidYMid meet">
        <defs>
          <!-- Branch gradient definitions -->
          <linearGradient id="grad-violet" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#a855f7" />
            <stop offset="50%" stop-color="#8b5cf6" />
            <stop offset="100%" stop-color="#7c3aed" />
          </linearGradient>
          <linearGradient id="grad-cyan" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#22d3ee" />
            <stop offset="50%" stop-color="#06b6d4" />
            <stop offset="100%" stop-color="#0891b2" />
          </linearGradient>
          <linearGradient id="grad-amber" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fbbf24" />
            <stop offset="50%" stop-color="#f59e0b" />
            <stop offset="100%" stop-color="#d97706" />
          </linearGradient>
          <linearGradient id="grad-pink" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f472b6" />
            <stop offset="50%" stop-color="#ec4899" />
            <stop offset="100%" stop-color="#db2777" />
          </linearGradient>
          <linearGradient id="grad-green" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#4ade80" />
            <stop offset="50%" stop-color="#22c55e" />
            <stop offset="100%" stop-color="#16a34a" />
          </linearGradient>
          <linearGradient id="grad-purple" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#c084fc" />
            <stop offset="50%" stop-color="#a855f7" />
            <stop offset="100%" stop-color="#9333ea" />
          </linearGradient>
          <linearGradient id="grad-orange" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fb923c" />
            <stop offset="50%" stop-color="#f97316" />
            <stop offset="100%" stop-color="#ea580c" />
          </linearGradient>
          
          <!-- Connector gradients -->
          <linearGradient id="conn-violet" gradientUnits="userSpaceOnUse" x1="-300" y1="0" x2="300" y2="0">
            <stop offset="0%" stop-color="#a855f7" stop-opacity="0.6" />
            <stop offset="50%" stop-color="#8b5cf6" stop-opacity="0.4" />
            <stop offset="100%" stop-color="#7c3aed" stop-opacity="0.6" />
          </linearGradient>
          
          <!-- Glow filters -->
          <filter id="glow-strong" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glow-subtle" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glow-pulse" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <!-- Arrow markers -->
          <marker id="arrowhead-violet" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto" markerUnits="strokeWidth">
            <polygon points="0 0, 10 3.5, 0 7" fill="url(#grad-violet)" />
          </marker>
          <marker id="arrowhead-cyan" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto" markerUnits="strokeWidth">
            <polygon points="0 0, 10 3.5, 0 7" fill="url(#grad-cyan)" />
          </marker>
          <marker id="arrowhead-amber" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto" markerUnits="strokeWidth">
            <polygon points="0 0, 10 3.5, 0 7" fill="url(#grad-amber)" />
          </marker>
          <marker id="arrowhead-pink" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto" markerUnits="strokeWidth">
            <polygon points="0 0, 10 3.5, 0 7" fill="url(#grad-pink)" />
          </marker>
          <marker id="arrowhead-green" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto" markerUnits="strokeWidth">
            <polygon points="0 0, 10 3.5, 0 7" fill="url(#grad-green)" />
          </marker>
          <marker id="arrowhead-purple" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto" markerUnits="strokeWidth">
            <polygon points="0 0, 10 3.5, 0 7" fill="url(#grad-purple)" />
          </marker>
          <marker id="arrowhead-orange" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto" markerUnits="strokeWidth">
            <polygon points="0 0, 10 3.5, 0 7" fill="url(#grad-orange)" />
          </marker>

          <!-- Node radial gradients -->
          <radialGradient id="node-violet-owned" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#d8b4fe" />
            <stop offset="50%" stop-color="#a855f7" />
            <stop offset="100%" stop-color="#7c3aed" />
          </radialGradient>
          <radialGradient id="node-cyan-owned" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#67e8f9" />
            <stop offset="50%" stop-color="#06b6d4" />
            <stop offset="100%" stop-color="#0891b2" />
          </radialGradient>
          <radialGradient id="node-amber-owned" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fde047" />
            <stop offset="50%" stop-color="#f59e0b" />
            <stop offset="100%" stop-color="#d97706" />
          </radialGradient>
          <radialGradient id="node-pink-owned" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fbcfe8" />
            <stop offset="50%" stop-color="#ec4899" />
            <stop offset="100%" stop-color="#db2777" />
          </radialGradient>
          <radialGradient id="node-green-owned" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#86efac" />
            <stop offset="50%" stop-color="#22c55e" />
            <stop offset="100%" stop-color="#16a34a" />
          </radialGradient>
          <radialGradient id="node-purple-owned" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#e9d5ff" />
            <stop offset="50%" stop-color="#a855f7" />
            <stop offset="100%" stop-color="#9333ea" />
          </radialGradient>
          <radialGradient id="node-orange-owned" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fed7aa" />
            <stop offset="50%" stop-color="#f97316" />
            <stop offset="100%" stop-color="#ea580c" />
          </radialGradient>
          
          <!-- Purchasable node gradients -->
          <radialGradient id="node-violet-purchasable" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#e9d5ff" stop-opacity="0.6" />
            <stop offset="100%" stop-color="#a855f7" stop-opacity="0.3" />
          </radialGradient>
          <radialGradient id="node-cyan-purchasable" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#cffafe" stop-opacity="0.6" />
            <stop offset="100%" stop-color="#06b6d4" stop-opacity="0.3" />
          </radialGradient>
          <radialGradient id="node-amber-purchasable" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fef3c7" stop-opacity="0.6" />
            <stop offset="100%" stop-color="#f59e0b" stop-opacity="0.3" />
          </radialGradient>
          <radialGradient id="node-pink-purchasable" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fce7f3" stop-opacity="0.6" />
            <stop offset="100%" stop-color="#ec4899" stop-opacity="0.3" />
          </radialGradient>
          <radialGradient id="node-green-purchasable" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#dcfce7" stop-opacity="0.6" />
            <stop offset="100%" stop-color="#22c55e" stop-opacity="0.3" />
          </radialGradient>
          <radialGradient id="node-purple-purchasable" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#f3e8ff" stop-opacity="0.6" />
            <stop offset="100%" stop-color="#a855f7" stop-opacity="0.3" />
          </radialGradient>
          <radialGradient id="node-orange-purchasable" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffedd5" stop-opacity="0.6" />
            <stop offset="100%" stop-color="#f97316" stop-opacity="0.3" />
          </radialGradient>

          <!-- Locked node gradient -->
          <radialGradient id="node-locked" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#334155" />
            <stop offset="100%" stop-color="#1e293b" />
          </radialGradient>
        </defs>

        <!-- Background starfield -->
        <g class="starfield">
          <circle v-for="(s, i) in starfield" :key="i" :cx="s.x" :cy="s.y" :r="s.r" fill="#3b82f6" :opacity="s.opacity" />
        </g>

        <!-- Branches -->
        <g v-for="branch in branches" :key="branch.id" class="shard-branch-group">
          <!-- Connector paths with gradient -->
          <path
            v-for="(nodeId, idx) in getVisibleNodes(branch.id)"
            :key="`conn-${nodeId}`"
            :d="getConnectorPath(nodeId, branch.id, idx)"
            :stroke="`url(#conn-${getBranchColorName(branch.id)})`"
            :marker-end="getMarkerId(branch.color)"
            stroke-width="2.5"
            fill="none"
            opacity="0.7"
            class="connector-path"
          />

          <!-- Node groups -->
          <g
            v-for="nodeId in getVisibleNodes(branch.id)"
            :key="nodeId"
            :transform="getNodeTransform(nodeId)"
            class="shard-node-group"
            @click="onNodeClick(nodeId)"
            @mouseenter="hoveredNode = nodeId"
            @mouseleave="hoveredNode = null"
          >
            <!-- Outer glow ring for owned nodes -->
            <circle
              v-if="isOwned(nodeId)"
              :r="getNodeRadius(nodeId) + 6"
              fill="url(#node-{{ getBranchColorId(nodeId) }}-owned)"
              opacity="0.15"
              class="node-glow-ring"
              :filter="hoveredNode === nodeId ? 'url(#glow-pulse)' : 'url(#glow-strong)'"
            />
            
            <!-- Purchasable pulse ring -->
            <circle
              v-else-if="canPurchase(nodeId)"
              :r="getNodeRadius(nodeId) + 4"
              fill="url(#node-{{ getBranchColorId(nodeId) }}-purchasable)"
              opacity="0.3"
              class="node-pulse-ring"
            />

            <!-- Main node circle -->
            <circle
              :r="getNodeRadius(nodeId)"
              :fill="getNodeFill(nodeId)"
              :stroke="getNodeStroke(nodeId)"
              stroke-width="2.5"
              class="shard-node-circle"
              :filter="isOwned(nodeId) ? 'url(#glow-subtle)' : (canPurchase(nodeId) ? 'url(#glow-subtle)' : '')"
            />
            
            <!-- Inner highlight for owned -->
            <circle
              v-if="isOwned(nodeId)"
              :r="getNodeRadius(nodeId) * 0.4"
              fill="url(#node-{{ getBranchColorId(nodeId) }}-owned)"
              opacity="0.4"
            />
            
            <!-- Node label -->
            <text
              v-if="getNodeRadius(nodeId) >= 12"
              text-anchor="middle"
              dominant-baseline="middle"
              :fill="isOwned(nodeId) ? '#ffffff' : (canPurchase(nodeId) ? '#e0e0e0' : '#64748b')"
              font-size="9"
              font-weight="600"
              class="node-label"
            >
              {{ node(nodeId).name.split(" ").pop() }}
            </text>
          </g>
        </g>

        <!-- Center Primer node -->
        <g class="shard-center-group">
          <circle
            r="34"
            fill="url(#node-violet-owned)"
            stroke="#a855f7"
            stroke-width="3"
            filter="url(#glow-strong)"
            class="shard-center-circle pulse-ring"
            data-tutorial-target="shard-primer"
            @click="onNodeClick('primer')"
            @mouseenter="hoveredNode = 'primer'"
            @mouseleave="hoveredNode = null"
          />
          <circle
            r="28"
            :fill="isOwned('primer') ? 'url(#node-violet-owned)' : 'url(#node-locked)'"
            :stroke="isOwned('primer') ? '#d8b4fe' : '#475569'"
            stroke-width="2"
            filter="url(#glow-subtle)"
            class="shard-center-circle"
            data-tutorial-target="shard-primer"
            @click="onNodeClick('primer')"
            @mouseenter="hoveredNode = 'primer'"
            @mouseleave="hoveredNode = null"
          />
          <text text-anchor="middle" dominant-baseline="middle" fill="#ffffff" font-size="14" font-weight="700" class="center-star">
            ★
          </text>
        </g>

        <!-- Gateway Page Press -->
        <g v-if="!isOwned('pagePress')" class="shard-gateway-group">
          <circle
            r="26"
            :cx="gatewayX"
            :cy="gatewayY"
            fill="url(#node-amber-owned)"
            :stroke="canPurchase('pagePress') ? '#fbbf24' : '#6b7280'"
            stroke-width="2"
            filter="url(#glow-strong)"
            class="shard-gateway-circle gateway-pulse"
            data-tutorial-target="shard-pagePress"
            @click="onNodeClick('pagePress')"
            @mouseenter="hoveredNode = 'pagePress'"
            @mouseleave="hoveredNode = null"
          />
          <circle
            r="22"
            :cx="gatewayX"
            :cy="gatewayY"
            :fill="canPurchase('pagePress') ? 'url(#node-amber-owned)' : 'url(#node-locked)'"
            :stroke="canPurchase('pagePress') ? '#fde047' : '#6b7280'"
            stroke-width="2"
            filter="url(#glow-subtle)"
            class="shard-gateway-circle"
            data-tutorial-target="shard-pagePress"
            @click="onNodeClick('pagePress')"
            @mouseenter="hoveredNode = 'pagePress'"
            @mouseleave="hoveredNode = null"
          />
          <text :x="gatewayX" :y="gatewayY + 4" text-anchor="middle" dominant-baseline="middle" fill="#1e293b" font-size="14" font-weight="700" class="gateway-icon">
            📖
          </text>
        </g>

        <g v-if="isOwned('pagePress')" class="shard-gateway-group">
          <circle
            r="28"
            cx="50"
            cy="0"
            fill="url(#node-amber-owned)"
            stroke="#fbbf24"
            stroke-width="3"
            filter="url(#glow-strong)"
            class="shard-gateway-circle gateway-complete"
          />
          <circle
            r="22"
            cx="50"
            cy="0"
            fill="url(#node-amber-owned)"
            stroke="#fde047"
            stroke-width="2"
            filter="url(#glow-subtle)"
            class="shard-gateway-circle"
          />
          <text x="50" y="4" text-anchor="middle" dominant-baseline="middle" fill="#1e293b" font-size="14" font-weight="700">
            ✓
          </text>
        </g>
      </svg>

      <!-- Tooltip -->
      <div
        v-if="hoveredNode"
        class="shard-tooltip"
        :style="tooltipStyle"
      >
        <div class="tooltip-header">
          <div class="tooltip-title">{{ node(hoveredNode).name }}</div>
          <span class="tooltip-branch" :style="{ color: getBranchColor(hoveredNode) }">{{ getBranchName(hoveredNode) }}</span>
        </div>
        <div class="tooltip-desc">{{ node(hoveredNode).description }}</div>
        <div v-if="!isOwned(hoveredNode) && requiresNames(hoveredNode).length" class="tooltip-reqs">
          <span class="reqs-label">Requires:</span>
          <span class="reqs-list">{{ requiresNames(hoveredNode).join(" + ") }}</span>
        </div>
        <div v-if="!isOwned(hoveredNode)" class="tooltip-cost">
          <span class="cost-icon">◈</span>
          <span>{{ formatNumber(node(hoveredNode).cost) }} Shards</span>
          <span v-if="canPurchase(hoveredNode)" class="tooltip-ready">Ready to unlock</span>
          <span v-else class="tooltip-locked">Locked</span>
        </div>
        <div v-if="isOwned(hoveredNode)" class="tooltip-owned">
          <span class="owned-icon">✓</span> Owned
        </div>
      </div>
    </div>

    <div class="mt-4 flex flex-wrap gap-2">
      <span v-for="branch in branches" :key="branch.id" class="branch-legend" :style="{ borderColor: branch.color, background: `linear-gradient(90deg, ${branch.color}22, transparent)` }">
        <span class="legend-dot" :style="{ background: branch.color }"></span>
        {{ branch.title }}
      </span>
    </div>

    <div
      v-if="!isOwned('pagePress') && props.tutorialStep >= 7 && props.tutorialStep <= 8"
      class="shard-locked-overlay"
      @click="emitUnlockGuidance"
    >
      <div class="shard-locked-content">
        <h4 class="text-violet-400 font-bold mb-1">Shard Tree Locked</h4>
        <p class="text-xs text-slate-300 mb-2">
          Purchase Primer → Page Press (10 Shards total) to unlock the tree and Layer 1 Publish.
        </p>
        <button
          class="px-3 py-1 rounded bg-slate-700 hover:bg-slate-600 text-sm text-slate-200"
        >
          Click to unlock
        </button>
      </div>
    </div>

    <p
      v-if="l1Unlocked"
      class="mt-3 rounded bg-emerald-950/70 px-2 py-1 text-xs text-emerald-300 border border-emerald-500/30"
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

const props = defineProps<{
  tutorialStep: number;
}>();

const emit = defineEmits<{
  "unlock-guidance": [];
  "node-purchased": [id: string];
}>();

const game = useGame();
const canvasRef = ref<HTMLElement | null>(null);
const hoveredNode = ref<string | null>(null);
const tooltipStyle = ref({ top: "0px", left: "0px" });

const branches = SHARD_BRANCHES as ShardBranchDefinition[];
const nodesById = new Map(SHARD_NODES.map((node) => [node.id, node] as const));
const { shards, l1Unlocked } = storeToRefs(game);

// Starfield background
const starfield = Array.from({ length: 60 }, () => ({
  x: (Math.random() - 0.5) * 600,
  y: (Math.random() - 0.5) * 600,
  r: Math.random() * 1.5 + 0.3,
  opacity: Math.random() * 0.5 + 0.1,
}));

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

const BRANCH_COLOR_NAMES: Record<string, string> = {
  word: "violet",
  idle: "cyan",
  economy: "amber",
  pages: "pink",
  combo: "green",
  shard: "purple",
  prestige: "orange",
};

function getBranchColorName(branchId: string): string {
  return BRANCH_COLOR_NAMES[branchId] ?? "violet";
}

function getBranchColorId(nodeId: string): string {
  const n = node(nodeId);
  const branch = branches.find((b) => b.id === n.branch);
  return getBranchColorName(branch?.id ?? "word");
}

function getBranchName(nodeId: string): string {
  const n = node(nodeId);
  const branch = branches.find((b) => b.id === n.branch);
  return branch?.title ?? "Unknown";
}

function onNodeClick(id: string) {
  if (canPurchase(id)) {
    const success = game.buyShardNode(id);
    if (success) {
      emit("node-purchased", id);
    }
  }
}

function emitUnlockGuidance() {
  emit("unlock-guidance");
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
  const colorId = getBranchColorId(nodeId);

  if (owned) return `url(#node-${colorId}-owned)`;
  if (purchasable) return `url(#node-${colorId}-purchasable)`;
  return "url(#node-locked)";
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
  min-height: 550px;
  position: relative;
}

.shard-tree-canvas {
  width: 100%;
  aspect-ratio: 1;
  min-height: 420px;
  overflow: hidden;
  border-radius: 0.75rem;
  background: 
    radial-gradient(ellipse at center, rgb(139 92 246 / 8%), transparent 70%),
    radial-gradient(ellipse at 30% 30%, rgb(6 182 212 / 5%), transparent 50%),
    radial-gradient(ellipse at 70% 70%, rgb(245 158 11 / 5%), transparent 50%),
    rgb(2 6 23 / 95%);
  border: 1px solid rgb(139 92 246 / 25%);
  position: relative;
}

.shard-tree-canvas::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image: 
    radial-gradient(circle at 20% 20%, rgb(139 92 246 / 3%) 1px, transparent 1px),
    radial-gradient(circle at 80% 80%, rgb(6 182 212 / 3%) 1px, transparent 1px),
    radial-gradient(circle at 40% 60%, rgb(245 158 11 / 2%) 1px, transparent 1px);
  background-size: 200px 200px, 150px 150px, 300px 300px;
  pointer-events: none;
  opacity: 0.5;
}

.shard-node-group {
  cursor: pointer;
  transition: filter 0.15s ease;
}

.shard-node-group:hover {
  filter: drop-shadow(0 0 10px currentColor);
  z-index: 10;
}

.shard-node-circle {
  transition: fill 0.2s ease, stroke 0.2s ease, r 0.2s ease;
}

.node-glow-ring {
  animation: pulse-ring 2.5s ease-in-out infinite;
}

.node-pulse-ring {
  animation: pulse-ring 1.8s ease-in-out infinite;
}

@keyframes pulse-ring {
  0%, 100% { opacity: 0.15; transform: scale(1); }
  50% { opacity: 0.35; transform: scale(1.1); }
}

.pulse-ring {
  animation: pulse-ring-center 3s ease-in-out infinite;
}

@keyframes pulse-ring-center {
  0%, 100% { opacity: 0.4; r: 34; }
  50% { opacity: 0.7; r: 38; }
}

.gateway-pulse {
  animation: gateway-pulse 2s ease-in-out infinite;
}

@keyframes gateway-pulse {
  0%, 100% { filter: url(#glow-strong); opacity: 0.8; }
  50% { filter: url(#glow-pulse); opacity: 1; }
}

.gateway-complete {
  animation: gateway-complete 4s ease-in-out infinite;
}

@keyframes gateway-complete {
  0%, 100% { filter: url(#glow-strong); }
  50% { filter: url(#glow-pulse); }
}

.connector-path {
  animation: connector-flow 3s linear infinite;
}

@keyframes connector-flow {
  0% { stroke-dashoffset: 0; }
  100% { stroke-dashoffset: 20; }
}

.shard-center-group {
  cursor: pointer;
}

.shard-center-circle {
  transition: fill 0.2s ease, stroke 0.2s ease, filter 0.2s ease;
}

.shard-center-group:hover .shard-center-circle {
  filter: url(#glow-strong);
}

.shard-gateway-group {
  cursor: pointer;
}

.shard-gateway-circle {
  transition: fill 0.2s ease, stroke 0.2s ease, filter 0.2s ease, r 0.2s ease;
}

.shard-gateway-group:hover .shard-gateway-circle {
  filter: url(#glow-strong);
  r: 24;
}

.center-star {
  animation: star-twinkle 2s ease-in-out infinite;
}

@keyframes star-twinkle {
  0%, 100% { opacity: 1; transform: scale(1) rotate(0deg); }
  50% { opacity: 0.8; transform: scale(1.1) rotate(180deg); }
}

.gateway-icon {
  animation: book-float 3s ease-in-out infinite;
}

@keyframes book-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2px); }
}

.node-label {
  pointer-events: none;
  text-shadow: 0 0 4px currentColor;
}

.shard-tooltip {
  position: absolute;
  pointer-events: none;
  z-index: 100;
  min-width: 200px;
  max-width: 300px;
  background: 
    linear-gradient(135deg, rgb(15 23 42 / 98%), rgb(30 41 59 / 95%)),
    radial-gradient(circle at top left, rgb(139 92 246 / 10%), transparent 50%);
  border: 1px solid rgb(139 92 246 / 40%);
  border-radius: 0.75rem;
  padding: 0.75rem 1rem;
  font-size: 11px;
  line-height: 1.5;
  box-shadow: 
    0 12px 32px rgb(0 0 0 / 60%), 
    0 0 0 1px rgb(139 92 246 / 20%),
    inset 0 1px 0 rgb(255 255 255 / 5%);
  animation: tooltip-fade 0.15s ease-out;
}

@keyframes tooltip-fade {
  from {
    opacity: 0;
    transform: translateY(-6px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.tooltip-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid rgb(139 92 246 / 20%);
}

.tooltip-title {
  font-weight: 700;
  color: #fcd34d;
  font-size: 12px;
}

.tooltip-branch {
  font-size: 9px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0.125rem 0.375rem;
  border-radius: 999px;
  background: currentColor;
  color: #0f172a;
  opacity: 0.2;
}

.tooltip-desc {
  color: #cbd5e1;
  margin-bottom: 0.5rem;
  font-size: 10px;
}

.tooltip-reqs {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 0.5rem;
  padding: 0.5rem;
  background: rgb(15 23 42 / 50%);
  border-radius: 0.375rem;
  border: 1px solid rgb(139 92 246 / 15%);
}

.reqs-label {
  font-size: 9px;
  font-weight: 600;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.reqs-list {
  font-size: 10px;
  color: #cbd5e1;
}

.tooltip-cost {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  background: linear-gradient(90deg, rgb(245 158 11 / 10%), transparent);
  border-radius: 0.375rem;
  border: 1px solid rgb(245 158 11 / 30%);
  margin-bottom: 0.5rem;
}

.cost-icon {
  font-size: 14px;
  filter: drop-shadow(0 0 4px #fbbf24);
}

.tooltip-ready {
  color: #22c55e;
  font-weight: 600;
  font-size: 10px;
}

.tooltip-locked {
  color: #ef4444;
  font-weight: 500;
  font-size: 10px;
}

.tooltip-owned {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.5rem;
  background: linear-gradient(90deg, rgb(34 197 94 / 10%), transparent);
  border-radius: 0.375rem;
  border: 1px solid rgb(34 197 94 / 30%);
  color: #22c55e;
  font-weight: 600;
  font-size: 10px;
}

.owned-icon {
  font-size: 12px;
  filter: drop-shadow(0 0 4px #22c55e);
}

.branch-legend {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem 0.5rem;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 500;
  color: #cbd5e1;
  border-width: 1px;
  border-style: solid;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  box-shadow: 0 0 6px currentColor;
}

@media (max-width: 640px) {
  .shard-tree-canvas {
    min-height: 350px;
  }

  .shard-tooltip {
    font-size: 10px;
    min-width: 160px;
    max-width: 260px;
  }
  
  .branch-legend {
    font-size: 9px;
    padding: 0.125rem 0.375rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .node-glow-ring,
  .node-pulse-ring,
  .pulse-ring,
  .gateway-pulse,
  .gateway-complete,
  .connector-path,
  .center-star,
  .gateway-icon {
    animation: none;
  }
}

.shard-locked-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgb(2 6 23 / 90%);
  border: 1px solid rgb(139 92 246 / 30%);
  border-radius: 0.75rem;
  pointer-events: auto;
  z-index: 10;
}

.shard-locked-content {
  text-align: center;
  padding: 1.5rem;
  max-width: 200px;
}

.shard-locked-content h4 {
  margin: 0 0 0.5rem 0;
  font-size: 0.875rem;
}

.shard-locked-content p {
  margin: 0 0 0.75rem 0;
  font-size: 0.75rem;
  line-height: 1.4;
}
</style>