<template>
  <section class="shard-tree-panel rounded-lg border border-violet-800/70 bg-slate-950/60 p-3">
    <h3 class="text-base font-bold font-['Georgia',serif] text-violet-200 flex items-center gap-2">
      <span class="text-xs opacity-70">SHARD</span>
      <span>Research</span>
      <div class="w-px h-6 bg-gradient-to-t from-violet-500 to-transparent mx-2" />
      <span class="text-xs text-amber-400 font-mono">{{ formatNumber(shards) }} ◈</span>
    </h3>
    <p class="mt-1 text-xs text-slate-400">
      Permanent nodes scale L0 word output, idle income, upgrade affordability, combo power, Shard gain, and L1 Pages.
      {{ ownedCount }}/{{ totalNodes }} unlocked
    </p>

    <div class="shard-tree-grid mt-4 relative" @mousemove="onMouseMove" @mouseleave="onMouseUp">
        <svg
          class="w-full h-full block"
          viewBox="0 0 1000 600"
          preserveAspectRatio="xMidYMid meet"
          @wheel="onWheel"
          @mousedown="onMouseDown"
          @mousemove="onMouseMove"
          @mouseup="onMouseUp"
          @mouseleave="onMouseUp"
        >
        <defs>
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
          <linearGradient id="conn-violet" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#a855f7" stop-opacity="0.6" />
            <stop offset="100%" stop-color="#7c3aed" stop-opacity="0.6" />
          </linearGradient>
          <linearGradient id="conn-cyan" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.6" />
            <stop offset="100%" stop-color="#0891b2" stop-opacity="0.6" />
          </linearGradient>
          <linearGradient id="conn-amber" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.6" />
            <stop offset="100%" stop-color="#d97706" stop-opacity="0.6" />
          </linearGradient>
          <linearGradient id="conn-pink" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f472b6" stop-opacity="0.6" />
            <stop offset="100%" stop-color="#db2777" stop-opacity="0.6" />
          </linearGradient>
          <linearGradient id="conn-green" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#4ade80" />
            <stop offset="50%" stop-color="#22c55e" />
            <stop offset="100%" stop-color="#16a34a" />
          </linearGradient>
          <linearGradient id="conn-purple" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#c084fc" />
            <stop offset="50%" stop-color="#a855f7" />
            <stop offset="100%" stop-color="#9333ea" />
          </linearGradient>
          <linearGradient id="conn-orange" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fb923c" />
            <stop offset="50%" stop-color="#f97316" />
            <stop offset="100%" stop-color="#ea580c" />
          </linearGradient>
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
          <radialGradient id="node-locked" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#334155" />
            <stop offset="100%" stop-color="#1e293b" />
          </radialGradient>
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
        </defs>
          <g :transform="`translate(${panX} ${panY}) scale(${scale})`">
          <g class="starfield">
          <circle v-for="(s, i) in starfield" :key="i" :cx="s.x" :cy="s.y" :r="s.r" fill="#3b82f6" :opacity="s.opacity" />
        </g>
        <g v-for="branch in branches" :key="branch.id" class="shard-branch-group">
          <path
            v-for="nodeId in getVisibleNodes(branch.id)"
            :key="`conn-${nodeId}`"
            :d="getConnectorPath(nodeId)"
            :stroke="`url(#conn-${getBranchColorName(branch.id)})`"
            :marker-end="getMarkerId(nodeId)"
            stroke-width="2.5"
            fill="none"
            opacity="0.7"
            class="connector-path"
          />
        </g>
        <g v-for="nodeId in orderedNodes()" :key="nodeId" class="shard-node-group"
          :transform="`translate(${node(nodeId).cx} ${node(nodeId).cy})`"
          @click="onNodeClick(nodeId)"
          @mouseenter="hoveredNode = nodeId"
          @mouseleave="hoveredNode = null"
        >
          <circle
            v-if="isOwned(nodeId)"
            :r="getNodeRadius(nodeId) + 6"
            :fill="`url(#node-${getBranchColorId(nodeId)}-owned)`"
            opacity="0.15"
            class="node-glow-ring"
            :filter="hoveredNode === nodeId ? 'url(#glow-pulse)' : 'url(#glow-strong)'"
          />
          <circle
            v-else-if="canPurchase(nodeId)"
            :r="getNodeRadius(nodeId) + 4"
            :fill="`url(#node-${getBranchColorId(nodeId)}-purchasable)`"
            opacity="0.3"
            class="node-pulse-ring"
          />
          <circle
            :r="getNodeRadius(nodeId)"
            :fill="getNodeFill(nodeId)"
            :stroke="getNodeStroke(nodeId)"
            stroke-width="2.5"
            class="shard-node-circle"
            :filter="isOwned(nodeId) ? 'url(#glow-subtle)' : (canPurchase(nodeId) ? 'url(#glow-subtle)' : '')"
          />
          <circle
            v-if="isOwned(nodeId)"
            :r="getNodeRadius(nodeId) * 0.4"
            :fill="`url(#node-${getBranchColorId(nodeId)}-owned)`"
            opacity="0.4"
          />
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
            cx="500"
            cy="300"
            fill="url(#node-amber-owned)"
            stroke="#fbbf24"
            stroke-width="3"
            filter="url(#glow-strong)"
            class="shard-gateway-circle gateway-complete"
          />
          <circle
            r="22"
            cx="500"
            cy="300"
            fill="url(#node-amber-owned)"
            stroke="#fde047"
            stroke-width="2"
            filter="url(#glow-subtle)"
            class="shard-gateway-circle"
          />
          <text x="500" y="304" text-anchor="middle" dominant-baseline="middle" fill="#1e293b" font-size="14" font-weight="700">
            ✓
          </text>
        </g>
        <g v-for="label in shardBranchLabels" :key="label.id" class="shard-section-label"
           :transform="`translate(${label.x} ${label.y})`">
          <text text-anchor="middle" dominant-baseline="middle" fill="#94a3b8" font-size="10" font-weight="700" letter-spacing="0.05em" class="section-label">
            {{ label.title }}
          </text>
        </g>
        </g>
        <div
          v-if="hoveredNodeDef"
          class="shard-tooltip absolute z-[101] p-3 rounded-lg bg-slate-900 border border-amber-400/50 text-amber-100 text-sm leading-relaxed shadow-2xl max-w-[320px] pointer-events-auto"
          :style="tooltipStyle"
        >
          <p class="font-bold mb-1 text-amber-300">{{ hoveredNodeDef.name }}</p>
          <p>{{ hoveredNodeDef.description }}</p>
          <div v-if="!isOwned(hoveredNodeDef.id) && requiresNames(hoveredNodeDef.id).length" class="tooltip-reqs">
            <span class="reqs-label">Requires:</span>
            <span class="reqs-list">{{ requiresNames(hoveredNodeDef.id).join(" + ") }}</span>
          </div>
          <div v-if="!isOwned(hoveredNodeDef.id)" class="tooltip-cost">
            <span class="cost-icon">◈</span>
            <span>{{ formatNumber(node(hoveredNodeDef.id).cost) }} Shards</span>
            <span v-if="canPurchase(hoveredNodeDef.id)" class="tooltip-ready">Ready to unlock</span>
            <span v-else class="tooltip-locked">Locked</span>
          </div>
          <div v-if="isOwned(hoveredNodeDef.id)" class="tooltip-owned">
            <span class="owned-icon">✓</span> Owned
          </div>
        </div>
      </svg>
      <div class="mt-4 flex flex-wrap gap-2 justify-center">
        <span v-for="branch in branches" :key="branch.id" class="branch-legend" :style="{ borderColor: branch.color, background: `linear-gradient(90deg, ${branch.color}22, transparent)` }">
          <span class="legend-dot" :style="{ background: branch.color }"></span>
          {{ branch.title }}
        </span>
      </div>
      <div
        v-if="!isOwned('pagePress') && tutorialStep >= 7 && tutorialStep <= 8"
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
      <p v-if="l1Unlocked" class="mt-3 rounded bg-emerald-950/70 px-2 py-1 text-xs text-emerald-300 border border-emerald-500/30">
        Layer 1 is open. Publish for Pages, then spend Pages on upgrades that persist and accelerate future runs.
      </p>
      <p v-else class="mt-3 text-xs text-slate-500">
        Complete the Primer → Page Press path to unlock Publish and enter the Pages loop.
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { storeToRefs } from "pinia";
import { useGame, SHARD_BRANCHES, SHARD_BRANCH_LABELS, SHARD_NODES } from "../engine/state";
import type { ShardNodeDefinition, ShardBranchDefinition } from "../engine/shardTree";
import { formatNumber } from "../formatNumber";

const { tutorialStep } = defineProps<{
  tutorialStep: number;
}>();

const emit = defineEmits<{
  "unlock-guidance": [];
  "node-purchased": [id: string];
}>();

const game = useGame();
const hoveredNode = ref<string | null>(null);
const hoveredNodeDef = computed(() => hoveredNode.value ? node(hoveredNode.value) : null);
const tooltipStyle = ref({ top: "0px", left: "0px" });

const scale = ref(1);
const panX = ref(0);
const panY = ref(0);
let isDragging = false;
let dragStartX = 0;
let dragStartY = 0;
let panStartX = 0;
let panStartY = 0;

const branches = SHARD_BRANCHES as ShardBranchDefinition[];
const shardBranchLabels = SHARD_BRANCH_LABELS;
const nodesById = new Map(SHARD_NODES.map((node) => [node.id, node] as const));
const { shards, l1Unlocked } = storeToRefs(game);

const starfield = Array.from({ length: 60 }, () => ({
  x: Math.random() * 1000,
  y: Math.random() * 600,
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

function getMarkerId(nodeId: string): string {
  const n = node(nodeId);
  const branch = branches.find((b) => b.id === n.branch);
  const color = branch?.color ?? "#8b5cf6";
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

function getConnectorPath(nodeId: string): string {
  const n = node(nodeId);
  if (n.id === "primer" || n.branch === "center") return "";
  const prevId = nodePrevId(n.id);
  const prev = nodesById.get(prevId);
  const cx = n.cx;
  const cy = n.cy;
  const px = prev?.cx ?? 500;
  const py = prev?.cy ?? 300;
  return `M${px} ${py} L${cx} ${cy}`;
}

function nodePrevId(nodeId: string): string {
  const n = node(nodeId);
  if (n.requires.length === 0) return "primer";
  return n.requires[n.requires.length - 1];
}

function getNodeRadius(nodeId: string): number {
  const n = node(nodeId);
  if (n.branch === "center") return n.id === "primer" ? 20 : 16;
  const base = 8;
  const owned = isOwned(nodeId);
  const purchasable = canPurchase(nodeId);
  return base + (owned ? 2 : 0) + (purchasable && !owned ? 1 : 0);
}

function getVisibleNodes(branchId: string): string[] {
  return game.getVisibleNodes?.(branchId) ?? [];
}

function orderedNodes() {
  return [...SHARD_NODES]
    .filter((n) => n.id !== "primer")
    .filter((n) => n.branch !== "center")
    .sort((a, b) => a.tier - b.tier || a.id.localeCompare(b.id))
    .map((n) => n.id);
}

const gatewayX = 500;
const gatewayY = 300;

const ownedCount = computed(() => game.shardNodes.size);
const totalNodes = SHARD_NODES.length;

function onNodeClick(id: string) {
  if (canPurchase(id)) {
    const success = game.buyShardNode(id);
    if (success) {
      emit("node-purchased", id);
    }
  }
}

function onWheel(e: WheelEvent) {
  e.preventDefault();
  const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;
  const oldScale = scale.value;
  const delta = -e.deltaY * 0.001;
  const newScale = Math.min(Math.max(oldScale + delta, 0.5), 3);
  const zoomCenterX = (mouseX - panX.value) / oldScale;
  const zoomCenterY = (mouseY - panY.value) / oldScale;
  scale.value = newScale;
  panX.value = mouseX - zoomCenterX * newScale;
  panY.value = mouseY - zoomCenterY * newScale;
  hoveredNode.value = null;
}

function onMouseDown(e: MouseEvent) {
  isDragging = true;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
  panStartX = panX.value;
  panStartY = panY.value;
  hoveredNode.value = null;
}

function onMouseUp() {
  isDragging = false;
}

function onMouseMove(e: MouseEvent) {
  if (isDragging) {
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    panX.value = panStartX + dx;
    panY.value = panStartY + dy;
    hoveredNode.value = null;
    return;
  }
  tooltipStyle.value = {
    top: `${e.clientY + 12}px`,
    left: `${e.clientX + 12}px`,
  };
}

function emitUnlockGuidance() {
  emit("unlock-guidance");
}
</script>