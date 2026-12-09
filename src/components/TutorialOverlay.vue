<template>
  <transition name="fade">
    <div
      v-if="props.step > 0 && props.step <= tutorialSteps.length"
      class="tutorial-overlay fixed inset-0 z-[100] flex flex-col"
    >
      <div
        class="tutorial-backdrop absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <div
        class="tutorial-spotlight absolute inset-0 pointer-events-none"
        :style="spotlightStyle"
      />
      <div
        class="tutorial-tooltip absolute z-[101] p-3 rounded-lg bg-slate-900 border border-amber-400/50 text-amber-100 text-sm leading-relaxed shadow-2xl"
        :style="tooltipStyle"
      >
        <p class="font-bold mb-1 text-amber-300">
          {{ tutorialSteps[props.step - 1].title }}
        </p>
        <p>{{ tutorialSteps[props.step - 1].text }}</p>
        <button
          v-if="props.step < tutorialSteps.length"
          class="mt-2 px-3 py-1 rounded bg-amber-600 text-white text-sm hover:bg-amber-500"
          @click="next"
        >
          Next &rarr;
        </button>
        <button
          v-else
          class="mt-2 px-3 py-1 rounded bg-amber-600 text-white text-sm hover:bg-amber-500"
          @click="finish"
        >
          Start Playing
        </button>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  step: number;
}>();

const emit = defineEmits<{
  next: [];
  finish: [];
}>();

const tutorialSteps = [
  {
    title: "Select tiles",
    text: "Click tiles on the board to select them. Click again to deselect.",
    target: "active-board",
    positions: { x: 50, y: 50 },
  },
  {
    title: "Submit a word",
    text: "Press Enter or click Submit to form a word. Valid words earn points.",
    target: "submit-btn",
    positions: { x: 50, y: 90 },
  },
  {
    title: "Watch your score grow",
    text: "Each valid word adds to your points. Try to make longer words.",
    target: "points-display",
    positions: { x: 10, y: 90 },
  },
  {
    title: "Upgrades",
    text: "Buy permanent upgrades with points in the Upgrades tab.",
    target: "upgrades-tab",
    positions: { x: 10, y: 10 },
  },
  {
    title: "Idle grids",
    text: "Mini-grids earn points even when you are not playing. Buy more grids in the Idle tab.",
    target: "idle-tab",
    positions: { x: 100, y: 10 },
  },
  {
    title: "Achievements",
    text: "Earn shards and rewards by completing achievements. Check your progress here.",
    target: "achievements-tab",
    positions: { x: 150, y: 10 },
  },
  {
    title: "Shard Tree",
    text: "Shards are used in the Shard Tree to unlock permanent power-ups. Buy Primer first.",
    target: "shards-tab",
    positions: { x: 50, y: 10 },
  },
  {
    title: "Buy Primer",
    text: "Purchase Primer for 3 Shards. It boosts word and idle points.",
    target: "shard-primer",
    positions: { x: 50, y: 50 },
  },
  {
    title: "Buy Page Press",
    text: "Purchase Page Press for 7 Shards. It unlocks Layer 1 Publish.",
    target: "shard-pagePress",
    positions: { x: 50, y: 50 },
  },
  {
    title: "Publish",
    text: "Earn enough points, then click Prestige (Publish) to convert them into Pages.",
    target: "prestige-btn",
    positions: { x: 50, y: 90 },
  },
];

const spotlightStyle = computed(() => {
  const step = tutorialSteps[props.step - 1];
  if (!step?.positions) return { left: "50%", top: "50%" };
  return {
    left: `${step.positions.x}%`,
    top: `${step.positions.y}%`,
  };
});

const tooltipStyle = computed(() => {
  const step = tutorialSteps[props.step - 1];
  const positions: Record<string, { left: number; top: number }> = {
    "active-board": { left: 10, top: 10 },
    "submit-btn": { left: 10, top: 10 },
    "points-display": { left: 10, top: 10 },
    "upgrades-tab": { left: 10, top: 10 },
    "idle-tab": { left: 10, top: 10 },
    "achievements-tab": { left: 10, top: 10 },
    "shards-tab": { left: 10, top: 10 },
    "shard-primer": { left: 10, top: 10 },
    "shard-pagePress": { left: 10, top: 10 },
    "prestige-btn": { left: 10, top: 10 },
  };
  const pos = positions[step?.target ?? ""] ?? { left: 10, top: 10 };
  return {
    left: `${pos.left}%`,
    top: `${pos.top}%`,
    width: "300px",
  };
});

function next() {
  emit("next");
}

function finish() {
  emit("finish");
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.tutorial-spotlight {
  width: 140px;
  height: 70px;
  background: radial-gradient(
    circle at center,
    rgba(255, 255, 255, 0.3) 0%,
    transparent 70%
  );
  mix-blend-mode: screen;
  pointer-events: none;
  filter: blur(8px);
  transform: translate(-50%, -50%);
  animation: spotlight-pulse 2s ease-in-out infinite;
}

@keyframes spotlight-pulse {
  0%,
  100% {
    opacity: 0.6;
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.2);
  }
}
</style>
