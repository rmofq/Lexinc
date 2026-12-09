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
    title: "Welcome to Lexind",
    text: "Start by opening the Shard Tree to begin unlocking Layer 1 Publish.",
    target: "shards-tab",
  },
  {
    title: "Buy Primer",
    text: "Purchase Primer for 3 Shards. It boosts word and idle points.",
    target: "shard-primer",
  },
  {
    title: "Buy Page Press",
    text: "Purchase Page Press for 7 Shards. It unlocks Layer 1 Publish.",
    target: "shard-pagePress",
  },
  {
    title: "Publish",
    text: "Earn enough points, then click Prestige (Publish) to convert them into Pages.",
    target: "prestige-btn",
  },
];

const spotlightStyle = computed(() => {
  const positions: Record<string, { x: number; y: number }> = {
    "shards-tab": { x: 50, y: 90 },
    "shard-primer": { x: 50, y: 50 },
    "shard-pagePress": { x: 50, y: 50 },
    "prestige-btn": { x: 50, y: 90 },
  };
  const pos = positions[tutorialSteps[props.step - 1]?.target ?? ""] ?? {
    x: 50,
    y: 50,
  };
  return {
    left: `${pos.x}%`,
    top: `${pos.y}%`,
  };
});

const tooltipStyle = computed(() => {
  const positions: Record<string, { left: number; top: number }> = {
    "shards-tab": { left: 10, top: 10 },
    "shard-primer": { left: 10, top: 10 },
    "shard-pagePress": { left: 10, top: 10 },
    "prestige-btn": { left: 10, top: 10 },
  };
  const pos = positions[tutorialSteps[props.step - 1]?.target ?? ""] ?? {
    left: 10,
    top: 10,
  };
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
