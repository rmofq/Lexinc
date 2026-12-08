<template>
  <div class="relative min-h-screen w-full overflow-hidden">
    <div
      v-if="toast"
      class="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded bg-red-600 text-white"
    >
      {{ toast }}
    </div>
    <button
      class="absolute top-2 right-2 z-20 px-2 py-1 rounded bg-slate-700"
      @click="onToggleMute"
    >
      {{ muted ? "??" : "??" }}
    </button>
    <button
      class="absolute top-2 right-8 z-20 px-2 py-1 rounded bg-slate-700"
      @click="onToggleAmbient"
    >
      {{ ambient ? "??" : "??" }}
    </button>
    <div class="absolute inset-0 bg-[url('/art/backgrounds/bg_main.png')] bg-cover bg-center" />
    <div
      v-if="!cleanBoard"
      class="absolute inset-0 bg-black/50"
    />
    <div class="relative z-10 h-full grid grid-cols-1 md:grid-cols-2 gap-2 p-2">
      <IdleSidePanel />
      <ActiveBoard
        v-model:clean-board="cleanBoard"
        @invalid-word="showToast('Not a valid word')"
        @action-blocked="showToast"
      />
    </div>
  </div>
  <DebugPanel />
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { useGame } from "./engine/state";
import { isMuted, toggleMute, isAmbientOn, toggleAmbient } from "./engine/sound";
import DebugPanel from "./components/DebugPanel.vue";
import IdleSidePanel from "./components/IdleSidePanel.vue";
import ActiveBoard from "./components/ActiveBoard.vue";

const game = useGame();
const toast = ref<string | null>(null);
const cleanBoard = ref(false);
let toastTimer: ReturnType<typeof setTimeout> | null = null;
function showToast(msg: string, ms = 2000) {
  toast.value = msg;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.value = null;
  }, ms);
}
const muted = ref(isMuted());
function onToggleMute() {
  toggleMute();
  muted.value = isMuted();
}
const ambient = ref(isAmbientOn());
function onToggleAmbient() {
  toggleAmbient();
  ambient.value = isAmbientOn();
}

function onKeydown(e: KeyboardEvent) {
  if (
    e.target instanceof HTMLElement &&
    (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))
  ) {
    return;
  }
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === "Enter") {
    e.preventDefault();
    const ok = game.submit();
    if (!ok) showToast("Not a valid word");
    return;
  }
  if (e.key === "Backspace") {
    e.preventDefault();
    game.deselectLast();
    return;
  }
  if (e.key === " " || e.key === "Space") {
    e.preventDefault();
    if (game.canShuffle) game.shuffle();
    return;
  }
  if (e.key === "/") {
    e.preventDefault();
    if (game.canShuffle) game.shuffle();
    return;
  }
  if (e.key === "?") {
    e.preventDefault();
    game.selectLetter("?");
    return;
  }
  if (/^[a-z]$/i.test(e.key)) {
    e.preventDefault();
    game.selectLetter(e.key);
  }
}

onMounted(() => {
  game.init();
  window.addEventListener("keydown", onKeydown);
  if (!isMuted()) toggleAmbient();
});

onUnmounted(() => {
  window.removeEventListener("keydown", onKeydown);
});
</script>
