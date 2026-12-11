<template>
  <div class="relative min-h-screen w-full">
    <div
      v-if="portrait"
      class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900 text-white p-6"
    >
      <h2 class="text-2xl font-bold mb-4">Rotate to Landscape</h2>
      <p class="text-slate-300 text-center mb-8">
        Please rotate your device to landscape orientation for the best experience.
      </p>
      <div class="w-64 h-36 border border-cyan-500/50 rounded flex items-center justify-center text-cyan-400 text-sm">
        ↻ Landscape mode
      </div>
    </div>
    <div v-if="toast" class="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded bg-red-600 text-white">
      {{ toast }}
    </div>
    <button class="absolute top-2 right-2 z-20 px-2 py-1 rounded bg-slate-700" @click="onToggleMute">
      {{ muted ? "🔇" : "🔊" }}
    </button>
    <button
      class="absolute top-2 right-8 z-20 px-2 py-1 rounded bg-slate-700"
      @click="onToggleAmbient"
    >
      {{ ambient ? "🔈" : "🔇" }}
    </button>
    <button
      class="absolute top-2 right-14 z-20 px-2 py-1 rounded bg-slate-700"
      @click="onToggleMusic"
      title="Music"
    >
      {{ musicMuted ? "🔇" : "🎵" }}
    </button>
    <input
      type="range"
      min="0"
      max="1"
      step="0.05"
      class="absolute top-2 right-22 z-20 w-20 accent-amber-400"
      :value="musicVolume"
      @input="onMusicVolume($event)"
    />
    <div class="absolute inset-0 bg-[url('/art/backgrounds/bg_main.png')] bg-cover bg-center" />
    <div class="absolute inset-0 bg-black/50" v-if="!cleanBoard" />
    <div class="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-2 p-2 max-w-[min(100vw,1400px)] mx-auto">
      <IdleSidePanel @action-blocked="showToast" />
      <ActiveBoard v-model:clean-board="cleanBoard" @invalid-word="showToast('Not a valid word')" @action-blocked="showToast" />
    </div>
  </div>
  <DebugPanel />
  <TutorialOverlay v-if="tutorialActive" :step="game.tutorialStep" @next="advanceTutorial" @finish="finishTutorial" />
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useGame } from "./engine/state";
import { isMuted, toggleMute, isAmbientOn, toggleAmbient } from "./engine/sound";
import DebugPanel from "./components/DebugPanel.vue";
import IdleSidePanel from "./components/IdleSidePanel.vue";
import ActiveBoard from "./components/ActiveBoard.vue";
import TutorialOverlay from "./components/TutorialOverlay.vue";

const game = useGame();
const toast = ref<string | null | undefined>(null);
const cleanBoard = ref(true);
let toastTimer: ReturnType<typeof setTimeout> | null = null;
const tutorialActive = computed(() => game.tutorialStep >= 0 && game.tutorialStep <= 9);
const musicVolume = computed(() => game.musicVolume);
const musicMuted = computed(() => game.musicMuted);
const music = game.music;
function showToast(msg: string, ms = 2000) {
  toast.value = msg;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.value = null;
  }, ms);
}
function advanceTutorial() {
  game.tutorialStep = game.tutorialStep + 1;
}
function finishTutorial() {
  game.tutorialStep = -2;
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
function onToggleMusic() {
  game.musicMuted = !game.musicMuted;
  music.setMuted(game.musicMuted);
  music.unlock();
}
function onMusicVolume(e: Event) {
  const target = e.target as HTMLInputElement;
  game.musicVolume = Number(target.value);
  music.setVolume(game.musicVolume);
  music.unlock();
}
function unlockAudio() {
  music.unlock();
}
const portrait = ref(window.innerWidth < window.innerHeight);
function onResize() {
  portrait.value = window.innerWidth < window.innerHeight;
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
  window.addEventListener("resize", onResize);
  window.addEventListener("mousedown", unlockAudio, { once: true });
  window.addEventListener("keydown", unlockAudio, { once: true });
});

onUnmounted(() => {
  window.removeEventListener("keydown", onKeydown);
  window.removeEventListener("resize", onResize);
});
</script>