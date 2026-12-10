<template>
  <transition name="fade">
    <div
      v-if="currentStep"
      class="tutorial-overlay fixed inset-0 z-[100] flex flex-col"
    >
      <div
        class="tutorial-backdrop absolute inset-0 bg-black/70 backdrop-blur-sm"
      />

      <!-- Spotlight hole cut out of the backdrop -->
      <div
        class="tutorial-spotlight absolute inset-0 pointer-events-none"
        :class="{ 'spotlight-rect': currentStep.targetType === 'rect', 'spotlight-circle': currentStep.targetType === 'circle' }"
        :style="spotlightStyle"
      />

      <!-- Tooltip with arrow pointing at the target -->
      <div
        class="tutorial-tooltip absolute z-[101] p-3 rounded-lg bg-slate-900 border border-amber-400/50 text-amber-100 text-sm leading-relaxed shadow-2xl max-w-[320px]"
        :style="tooltipStyle"
      >
        <div class="tooltip-arrow" :style="arrowStyle" />
        <p class="font-bold mb-1 text-amber-300">{{ currentStep.title }}</p>
        <p>{{ currentStep.text }}</p>
        <button
          v-if="currentStep.waitForInteraction"
          class="mt-2 px-3 py-1 rounded bg-amber-600 text-white text-sm hover:bg-amber-500 disabled:opacity-50 disabled:cursor-not-allowed"
          :disabled="!interactionDone"
          @click="next"
        >
          {{ interactionLabel }}
        </button>
        <button
          v-else-if="currentStep.index < tutorialSteps.length - 1"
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
import { ref, computed, onMounted, onUnmounted } from "vue";

const props = defineProps<{
  step: number;
}>();

const emit = defineEmits<{
  next: [];
  finish: [];
}>();

const tutorialSteps = [
  {
    index: 0,
    title: "Select tiles",
    text: "Click tiles on the board to select them. Click again to deselect.",
    target: "board",
    targetType: "rect" as const,
    waitForInteraction: true,
    interactionLabel: "I selected tiles",
  },
  {
    index: 1,
    title: "Submit a word",
    text: "Press Submit to form a word. Valid words earn points.",
    target: "submit",
    targetType: "circle" as const,
    waitForInteraction: true,
    interactionLabel: "I submitted a word",
  },
  {
    index: 2,
    title: "Watch your score grow",
    text: "Each valid word adds to your points. Try longer words for more points.",
    target: "points-display",
    targetType: "circle" as const,
    waitForInteraction: false,
  },
  {
    index: 3,
    title: "Upgrades tab",
    text: "Buy permanent upgrades with points in the Upgrades tab.",
    target: "tab-upgrades",
    targetType: "circle" as const,
    waitForInteraction: true,
    interactionLabel: "I opened Upgrades",
  },
  {
    index: 4,
    title: "Idle grids tab",
    text: "Mini-grids earn points even when you are away. Buy more grids here.",
    target: "tab-idle",
    targetType: "circle" as const,
    waitForInteraction: true,
    interactionLabel: "I opened Idle grids",
  },
  {
    index: 5,
    title: "Achievements tab",
    text: "Earn shards and rewards by completing achievements.",
    target: "tab-achievements",
    targetType: "circle" as const,
    waitForInteraction: true,
    interactionLabel: "I opened Achievements",
  },
  {
    index: 6,
    title: "Shard Tree tab",
    text: "Shards unlock permanent power-ups. Open the Shard Tree tab.",
    target: "tab-shards",
    targetType: "circle" as const,
    waitForInteraction: true,
    interactionLabel: "I opened Shard Tree",
  },
  {
    index: 7,
    title: "Buy Primer",
    text: "Purchase Primer for 3 Shards. It boosts word and idle points.",
    target: "shard-primer",
    targetType: "circle" as const,
    waitForInteraction: true,
    interactionLabel: "I bought Primer",
  },
  {
    index: 8,
    title: "Buy Page Press",
    text: "Purchase Page Press for 7 Shards. It unlocks Layer 1 Publish.",
    target: "shard-pagePress",
    targetType: "circle" as const,
    waitForInteraction: true,
    interactionLabel: "I bought Page Press",
  },
  {
    index: 9,
    title: "Publish",
    text: "Earn enough points, then click Prestige (Publish) to convert them into Pages.",
    target: "prestige-btn",
    targetType: "circle" as const,
    waitForInteraction: true,
    interactionLabel: "I published",
  },
];

const currentStep = computed(() => tutorialSteps.find((s) => s.index === props.step));

const interactionDone = ref(false);

function resetInteraction() {
  interactionDone.value = false;
}

function handleClick(event: MouseEvent) {
  const target = (event.target as HTMLElement).closest("[data-tutorial-target]");
  if (!target) return;
  const targetId = target.getAttribute("data-tutorial-target");
  if (targetId === currentStep.value?.target) {
    interactionDone.value = true;
  }
}

onMounted(() => {
  document.addEventListener("click", handleClick);
});

onUnmounted(() => {
  document.removeEventListener("click", handleClick);
});

function next() {
  if (currentStep.value?.waitForInteraction && !interactionDone.value) return;
  resetInteraction();
  emit("next");
}

function finish() {
  emit("finish");
}

const spotlightStyle = computed(() => {
  const step = currentStep.value;
  if (!step) return {};

  const positions: Record<string, { left: number; top: number; width: number; height: number }> = {
    board: { left: 0, top: 0, width: 100, height: 60 },
    submit: { left: 48, top: 86, width: 14, height: 8 },
    "points-display": { left: 0, top: 86, width: 20, height: 8 },
    "tab-upgrades": { left: 3, top: 10, width: 12, height: 6 },
    "tab-idle": { left: 17, top: 10, width: 10, height: 6 },
    "tab-achievements": { left: 29, top: 10, width: 14, height: 6 },
    "tab-shards": { left: 45, top: 10, width: 10, height: 6 },
    "shard-primer": { left: 42, top: 48, width: 16, height: 10 },
    "shard-pagePress": { left: 42, top: 48, width: 16, height: 10 },
    "prestige-btn": { left: 48, top: 90, width: 14, height: 6 },
  };

  const pos = positions[step.target];
  if (!pos) return {};

  if (step.targetType === "rect") {
    return {
      left: `${pos.left}%`,
      top: `${pos.top}%`,
      width: `${pos.width}%`,
      height: `${pos.height}%`,
    };
  }
  const cx = pos.left + pos.width / 2;
  const cy = pos.top + pos.height / 2;
  const r = Math.max(pos.width, pos.height) / 2 + 4;
  return {
    left: `${cx}%`,
    top: `${cy}%`,
    width: `${r * 2}px`,
    height: `${r * 2}px`,
  };
});

const tooltipStyle = computed(() => {
  const step = currentStep.value;
  if (!step) return {};

  const positions: Record<string, { left: number; top: number }> = {
    board: { left: 10, top: 10 },
    submit: { left: 60, top: 84 },
    "points-display": { left: 24, top: 84 },
    "tab-upgrades": { left: 18, top: 10 },
    "tab-idle": { left: 30, top: 10 },
    "tab-achievements": { left: 46, top: 10 },
    "tab-shards": { left: 58, top: 10 },
    "shard-primer": { left: 60, top: 46 },
    "shard-pagePress": { left: 60, top: 46 },
    "prestige-btn": { left: 65, top: 88 },
  };

  const pos = positions[step.target] ?? { left: 10, top: 10 };
  return {
    left: `${pos.left}%`,
    top: `${pos.top}%`,
  };
});

const arrowStyle = computed(() => {
  const step = currentStep.value;
  if (!step) return {};

  const positions: Record<string, { left: string; top: string }> = {
    board: { left: "15%", top: "-10px" },
    submit: { left: "8%", top: "-10px" },
    "points-display": { left: "15%", top: "-10px" },
    "tab-upgrades": { left: "20%", top: "-10px" },
    "tab-idle": { left: "20%", top: "-10px" },
    "tab-achievements": { left: "20%", top: "-10px" },
    "tab-shards": { left: "20%", top: "-10px" },
    "shard-primer": { left: "10%", top: "-10px" },
    "shard-pagePress": { left: "10%", top: "-10px" },
    "prestige-btn": { left: "15%", top: "-10px" },
  };

  const pos = positions[step.target] ?? { left: "10%", top: "-10px" };
  return {
    left: pos.left,
    top: pos.top,
  };
});

const interactionLabel = computed(() => currentStep.value?.interactionLabel ?? "Next &rarr;");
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

.tutorial-backdrop {
  mix-blend-mode: normal;
}

.tutorial-spotlight {
  pointer-events: none;
  transform: translate(-50%, -50%);
  animation: spotlight-pulse 2s ease-in-out infinite;
  will-change: transform;
}

.spotlight-circle {
  border-radius: 50%;
}

.spotlight-rect {
  border-radius: 12px;
}

@keyframes spotlight-pulse {
  0%,
  100% {
    opacity: 0.6;
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.15);
  }
}

.tutorial-tooltip {
  transform: translate(-50%, -50%);
  pointer-events: auto;
  white-space: normal;
}

.tooltip-arrow {
  position: absolute;
  width: 14px;
  height: 14px;
  background: rgb(30, 41, 59);
  border: 1px solid rgb(203, 213, 225);
  border-right: 1px solid transparent;
  border-bottom: 1px solid transparent;
  transform: rotate(45deg);
  pointer-events: none;
}
</style>
