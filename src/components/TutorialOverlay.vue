<template>
  <transition name="fade">
    <div
      v-if="currentStep"
      class="tutorial-overlay fixed inset-0 z-[100] flex flex-col pointer-events-none"
    >
      <!-- Dark backdrop: pointer-events none so clicks pass through -->
      <div
        class="tutorial-backdrop absolute inset-0 bg-black/70 backdrop-blur-sm"
      />

      <!-- Spotlight hole: visual only, pointer-events none -->
      <div
        class="tutorial-spotlight absolute inset-0 pointer-events-none"
        :class="{ 'spotlight-rect': currentStep?.targetType === 'rect', 'spotlight-circle': currentStep?.targetType === 'circle' }"
        :style="spotlightStyle"
      />

      <!-- Tooltip: pointer-events auto so only tooltip clicks are captured -->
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
    targetType: "rect",
    waitForInteraction: true,
    interactionLabel: "I selected tiles",
    spotlight: { left: 48, top: 50, width: 34, height: 34 },
    tooltip: { left: 50, top: 88 },
    arrow: { left: "48%", top: "-10px" },
  },
  {
    index: 1,
    title: "Submit a word",
    text: "Press Submit to form a word. Valid words earn points.",
    target: "submit",
    targetType: "circle",
    waitForInteraction: true,
    interactionLabel: "I submitted a word",
    spotlight: { left: 60, top: 88 },
    tooltip: { left: 30, top: 86 },
    arrow: { left: "50%", top: "-10px" },
  },
  {
    index: 2,
    title: "Watch your score grow",
    text: "Each valid word adds to your points. Try longer words for more points.",
    target: "points-display",
    targetType: "circle",
    waitForInteraction: false,
    spotlight: { left: 10, top: 90 },
    tooltip: { left: 10, top: 72 },
    arrow: { left: "30%", top: "-10px" },
  },
  {
    index: 3,
    title: "Upgrades tab",
    text: "Buy permanent upgrades with points in the Upgrades tab.",
    target: "tab-upgrades",
    targetType: "circle",
    waitForInteraction: true,
    interactionLabel: "I opened Upgrades",
    spotlight: { left: 4, top: 12 },
    tooltip: { left: 22, top: 10 },
    arrow: { left: "30%", top: "-10px" },
  },
  {
    index: 4,
    title: "Idle grids tab",
    text: "Mini-grids earn points even when you are away. Buy more grids here.",
    target: "tab-idle",
    targetType: "circle",
    waitForInteraction: true,
    interactionLabel: "I opened Idle grids",
    spotlight: { left: 18, top: 12 },
    tooltip: { left: 36, top: 10 },
    arrow: { left: "30%", top: "-10px" },
  },
  {
    index: 5,
    title: "Achievements tab",
    text: "Earn shards and rewards by completing achievements.",
    target: "tab-achievements",
    targetType: "circle",
    waitForInteraction: true,
    interactionLabel: "I opened Achievements",
    spotlight: { left: 30, top: 12 },
    tooltip: { left: 48, top: 10 },
    arrow: { left: "30%", top: "-10px" },
  },
  {
    index: 6,
    title: "Shard Tree tab",
    text: "Shards unlock permanent power-ups. Open the Shard Tree tab.",
    target: "tab-shards",
    targetType: "circle",
    waitForInteraction: true,
    interactionLabel: "I opened Shard Tree",
    spotlight: { left: 46, top: 12 },
    tooltip: { left: 60, top: 10 },
    arrow: { left: "30%", top: "-10px" },
  },
  {
    index: 7,
    title: "Buy Primer",
    text: "Purchase Primer for 3 Shards. It boosts word and idle points.",
    target: "shard-primer",
    targetType: "circle",
    waitForInteraction: true,
    interactionLabel: "I bought Primer",
    spotlight: { left: 50, top: 48 },
    tooltip: { left: 66, top: 46 },
    arrow: { left: "20%", top: "-10px" },
  },
  {
    index: 8,
    title: "Buy Page Press",
    text: "Purchase Page Press for 7 Shards. It unlocks Layer 1 Publish.",
    target: "shard-pagePress",
    targetType: "circle",
    waitForInteraction: true,
    interactionLabel: "I bought Page Press",
    spotlight: { left: 50, top: 48 },
    tooltip: { left: 66, top: 46 },
    arrow: { left: "20%", top: "-10px" },
  },
  {
    index: 9,
    title: "Publish",
    text: "Earn enough points, then click Prestige (Publish) to convert them into Pages.",
    target: "prestige-btn",
    targetType: "circle",
    waitForInteraction: true,
    interactionLabel: "I published",
    spotlight: { left: 86, top: 5 },
    tooltip: { left: 80, top: 5 },
    arrow: { left: "30%", top: "-10px" },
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
  if (!step || !step.spotlight) return {};

  const s = step.spotlight!;
  const left = s.left!;
  const top = s.top!;
  const width = s.width!;
  const height = s.height!;

  if (step.targetType === "rect") {
    return {
      left: `${left}%`,
      top: `${top}%`,
      width: `${width}%`,
      height: `${height}%`,
    };
  }
  const cx = left + width / 2;
  const cy = top + height / 2;
  const r = Math.max(width, height) / 2 + 4;
  return {
    left: `${cx}%`,
    top: `${cy}%`,
    width: `${r * 2}px`,
    height: `${r * 2}px`,
  };
});

const tooltipStyle = computed(() => {
  const step = currentStep.value;
  if (!step || !step.tooltip) return {};
  const t = step.tooltip;
  return {
    left: `${t.left}%`,
    top: `${t.top}%`,
  };
});

const arrowStyle = computed(() => {
  const step = currentStep.value;
  if (!step || !step.arrow) return {};
  return {
    left: step.arrow.left,
    top: step.arrow.top,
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
  /* Clicks pass through to elements underneath */
  pointer-events: none;
  will-change: transform;
}

.spotlight-circle {
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(
    circle at center,
    rgba(255, 255, 255, 0.35) 0%,
    transparent 70%
  );
  mix-blend-mode: screen;
  filter: blur(8px);
  transform: translate(-50%, -50%);
  animation: spotlight-pulse 2s ease-in-out infinite;
  pointer-events: none;
  will-change: transform;
}

.spotlight-rect {
  position: absolute;
  border-radius: 12px;
  background: radial-gradient(
    ellipse at center,
    rgba(255, 255, 255, 0.35) 0%,
    transparent 70%
  );
  mix-blend-mode: screen;
  filter: blur(4px);
  transform: translate(-50%, -50%);
  animation: spotlight-pulse 2s ease-in-out infinite;
  pointer-events: none;
  will-change: transform;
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
  position: absolute;
  transform: translate(-50%, -50%);
  pointer-events: auto;
  white-space: normal;
  will-change: transform;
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
