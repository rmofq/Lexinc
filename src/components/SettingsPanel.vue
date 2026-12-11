<template>
  <div
    v-if="open"
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm"
    @click.self="close"
  >
    <div
      class="relative w-full max-w-md mx-4 bg-slate-950 border border-slate-700 rounded-xl p-5 shadow-2xl"
      @click.stop
    >
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-base font-bold text-slate-100">Settings</h2>
        <button
          @click="close"
          class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
          title="Close"
        >
          ✕
        </button>
      </div>

      <section class="mb-5">
        <div class="flex items-center gap-2 mb-3">
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Audio</span>
        </div>
        <div class="space-y-3">
          <label class="flex items-center justify-between text-xs text-slate-300">
            <span>Master mute</span>
            <button
              :class="`px-2 py-1 rounded text-xs ${masterMuted ? 'bg-amber-900/50 text-amber-300' : 'bg-slate-800 text-slate-400'}`"
              @click="toggleMasterMute"
            >
              {{ masterMuted ? "🔇" : "🔊" }}
            </button>
          </label>
          <label class="flex items-center justify-between text-xs text-slate-300">
            <span>Ambient</span>
            <button
              :class="`px-2 py-1 rounded text-xs ${ambient ? 'bg-slate-700 text-slate-200' : 'bg-slate-800 text-slate-500'}`"
              @click="toggleAmbient"
            >
              {{ ambient ? "🔈" : "🔇" }}
            </button>
          </label>
          <label class="flex items-center justify-between text-xs text-slate-300">
            <span>Music</span>
            <button
              :class="`px-2 py-1 rounded text-xs ${musicMuted ? 'bg-amber-900/50 text-amber-300' : 'bg-slate-700 text-slate-200'}`"
              @click="toggleMusic"
            >
              {{ musicMuted ? "🔇" : "🎵" }}
            </button>
          </label>
          <div class="flex items-center gap-2 text-xs text-slate-400">
            <span class="w-10">Vol</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              class="w-24 accent-amber-400"
              :value="musicVolume"
              @input="onMusicVolume"
            />
            <span class="w-10 text-right">{{ (musicVolume * 100).toFixed(0) }}%</span>
          </div>
        </div>
      </section>

      <section class="mb-5 border-t border-slate-800/60 pt-4">
        <div class="flex items-center gap-2 mb-3">
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Save</span>
        </div>
        <div class="space-y-3">
          <label class="flex items-center justify-between text-xs text-slate-300 cursor-pointer select-none">
            <span>Autosave</span>
            <button
              :class="`px-2 py-1 rounded text-xs ${autosave ? 'bg-slate-700 text-slate-200' : 'bg-slate-800 text-slate-500'}`"
              @click="toggleAutosave"
            >
              {{ autosave ? "On" : "Off" }}
            </button>
          </label>
          <button
            @click="exportSave"
            class="w-full py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs text-slate-200 text-left"
          >
            📤 Export save
          </button>
          <div class="relative">
            <textarea
              v-model="importText"
              readonly
              rows="2"
              class="w-full mb-1 text-[10px] text-slate-400 bg-slate-900 border border-slate-700 rounded p-2 break-all select-text"
              placeholder="Paste save code here"
            ></textarea>
            <button
              @click="importSave"
              class="w-full py-1.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs text-slate-200"
            >
            📥 Import save
            </button>
          </div>
          <button
            @click="resetSave"
            class="w-full py-2 rounded bg-red-900/20 hover:bg-red-900/40 border border-red-900/50 text-xs text-red-300"
          >
            🗑️ Reset save
          </button>
        </div>
      </section>

      <p class="text-[10px] text-slate-500 text-center">
        Changes apply immediately. Export before clearing or resetting.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useGame, setAutosave } from "../engine/state";
import { isMuted, toggleMute, isAmbientOn, toggleAmbient } from "../engine/sound";

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{ "update:open": [boolean] }>();

const game = useGame();
const open = computed({
  get: () => props.open,
  set: (v: boolean) => emit("update:open", v),
});

const close = () => open.value = false;

const masterMuted = computed(() => isMuted());
const toggleMasterMute = () => { toggleMute(); };

const ambient = computed(() => isAmbientOn());

const musicMuted = computed(() => game.musicMuted);
const musicVolume = computed(() => game.musicVolume);
const music = game.music;

const toggleMusic = () => {
  game.musicMuted = !game.musicMuted;
  music.setMuted(game.musicMuted);
  music.unlock();
};

const onMusicVolume = (e: Event) => {
  const target = e.target as HTMLInputElement;
  const v = Number(target.value);
  game.musicVolume = v;
  music.setVolume(v);
  music.unlock();
};

const autosave = computed(() => game.isAutosaveEnabled());
const toggleAutosave = () => setAutosave(!game.isAutosaveEnabled());

const importText = ref("");

const exportSave = () => {
  const data = game.exportSave();
  importText.value = data;
  navigator.clipboard.writeText(data).catch(() => {});
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "lexinc-save.json";
  a.click();
  URL.revokeObjectURL(url);
};

const importSave = () => {
  const ok = game.importSave(importText.value.trim());
  if (!ok) {
    alert("Invalid save code");
    return;
  }
  importText.value = "";
  close();
};

const resetSave = () => {
  setAutosave(false);
  localStorage.removeItem("lexinc-save");
  sessionStorage.removeItem("lexinc-save");
  location.reload();
};
</script>
