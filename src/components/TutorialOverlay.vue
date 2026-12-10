<template>
  <transition name="fade">
    <div
      v-if="currentStep"
      class="tutorial-overlay fixed inset-0 z-[100] flex flex-col pointer-events-none"
    >
      <!-- Dark backdrop: clicks pass through to elements underneath -->
      <div
        class="tutorial-backdrop absolute inset-0 bg-black/70 backdrop-blur-sm"
        pointer-events="none"
      />

      <!-- Spotlight hole: visual only, positioned over the target element -->
      <div
        class="tutorial-spotlight absolute pointer-events-none"
        :class="{ 'spotlight-rect': currentStep?.targetType === 'rect', 'spotlight-circle': currentStep?.targetType === 'circle' }"
        :style="spotlightStyle"
      />

      <!-- Tooltip: positioned adjacent to target with arrow pointing at it -->
      <div
        class="tutorial-tooltip absolute z-[101] p-3 rounded-lg bg-slate-900 border border-amber-400/50 text-amber-100 text-sm leading-relaxed shadow-2xl max-w-[320px] pointer-events-auto"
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
    placement: "bottom" as const,
  },
  {
    index: 1,
    title: "Submit a word",
    text: "Press Submit to form a word. Valid words earn points.",
    target: "submit",
    targetType: "circle" as const,
    waitForInteraction: true,
    interactionLabel: "I submitted a word",
    placement: "top" as const,
  },
  {
    index: 2,
    title: "Watch your score grow",
    text: "Each valid word adds to your points. Try longer words for more points.",
    target: "points-display",
    targetType: "circle" as const,
    waitForInteraction: false,
    placement: "top" as const,
  },
  {
    index: 3,
    title: "Upgrades tab",
    text: "Buy permanent upgrades with points in the Upgrades tab.",
    target: "tab-upgrades",
    targetType: "circle" as const,
    waitForInteraction: true,
    interactionLabel: "I opened Upgrades",
    placement: "bottom" as const,
  },
  {
    index: 4,
    title: "Idle grids tab",
    text: "Mini-grids earn points even when you are away. Buy more grids here.",
    target: "tab-idle",
    targetType: "circle" as const,
    waitForInteraction: true,
    interactionLabel: "I opened Idle grids",
    placement: "bottom" as const,
  },
  {
    index: 5,
    title: "Achievements tab",
    text: "Earn shards and rewards by completing achievements.",
    target: "tab-achievements",
    targetType: "circle" as const,
    waitForInteraction: true,
    interactionLabel: "I opened Achievements",
    placement: "bottom" as const,
  },
  {
    index: 6,
    title: "Shard Tree tab",
    text: "Shards unlock permanent power-ups. Open the Shard Tree tab.",
    target: "tab-shards",
    targetType: "circle" as const,
    waitForInteraction: true,
    interactionLabel: "I opened Shard Tree",
    placement: "bottom" as const,
  },
  {
    index: 7,
    title: "Buy Primer",
    text: "Purchase Primer for 3 Shards. It boosts word and idle points.",
    target: "shard-primer",
    targetType: "circle" as const,
    waitForInteraction: true,
    interactionLabel: "I bought Primer",
    placement: "right" as const,
  },
  {
    index: 8,
    title: "Buy Page Press",
    text: "Purchase Page Press for 7 Shards. It unlocks Layer 1 Publish.",
    target: "shard-pagePress",
    targetType: "circle" as const,
    waitForInteraction: true,
    interactionLabel: "I bought Page Press",
    placement: "right" as const,
  },
  {
    index: 9,
    title: "Publish",
    text: "Earn enough points, then click Prestige (Publish) to convert them into Pages.",
    target: "prestige-btn",
    targetType: "circle" as const,
    waitForInteraction: true,
    interactionLabel: "I published",
    placement: "left" as const,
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

type TargetRect = {
  left: number;
  top: number;
  width: number;
  height: number;
};

function getTargetRect(target: string): TargetRect | null {
  const el = document.querySelector(`[data-tutorial-target="${target}"]`);
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  return {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
  };
}

const spotlightStyle = computed(() => {
  const step = currentStep.value;
  if (!step) return {};

  const rect = getTargetRect(step.target);
  if (!rect) return {};

  if (step.targetType === "rect") {
    return {
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
    };
  }
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const r = Math.max(rect.width, rect.height) / 2 + 8;
  return {
    left: `${cx - r}px`,
    top: `${cy - r}px`,
    width: `${r * 2}px`,
    height: `${r * 2}px`,
  };
});

const tooltipStyle = computed(() => {
  const step = currentStep.value;
  if (!step) return {};

  const rect = getTargetRect(step.target);
  if (!rect) return {};

  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  let left = 0;
  let top = 0;

  switch (step.placement) {
    case "bottom":
      left = cx;
      top = rect.top + rect.height + 16;
      break;
    case "top":
      left = cx;
      top = rect.top - 16;
      break;
    case "right":
      left = rect.left + rect.width + 16;
      top = cy;
      break;
    case "left":
      left = rect.left - 16;
      top = cy;
      break;
  }

  return {
    left: `${left}px`,
    top: `${top}px`,
  };
});

const arrowStyle = computed(() => {
  const step = currentStep.value;
  if (!step) return {};

  const rect = getTargetRect(step.target);
  if (!rect) return {};

  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  let left = 0;
  let top = 0;

  switch (step.placement) {
    case "bottom":
      left = cx - 7;
      top = rect.top + rect.height - 3;
      break;
    case "top":
      left = cx - 7;
      top = rect.top - 3;
      break;
    case "right":
      left = rect.left + rect.width - 3;
      top = cy - 7;
      break;
    case "left":
      left = rect.left - 3;
      top = cy - 7;
      break;
  }

  return {
    left: `${left}px`,
    top: `${top}px`,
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
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  pointer-events: none;
}

.tutorial-spotlight {
  position: absolute;
  pointer-events: none;
  animation: spotlight-pulse 2s ease-in-out infinite;
}

.spotlight-circle {
  border-radius: 50%;
  background: radial-gradient(
    circle at center,
    rgba(255, 255, 255, 0.35) 0%,
    transparent 70%
  );
  mix-blend-mode: screen;
  filter: blur(8px);
}

.spotlight-rect {
  border-radius: 12px;
  background: radial-gradient(
    ellipse at center,
    rgba(255, 255, 255, 0.35) 0%,
    transparent 70%
  );
  mix-blend-mode: screen;
  filter: blur(4px);
}

@keyframes spotlight-pulse {
  0%,
  100% {
    opacity: 0.6;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.15);
  }
}

.tutorial-tooltip {
  position: absolute;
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
