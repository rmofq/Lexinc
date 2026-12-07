<template>
  <div
    v-if="show"
    class="fixed bottom-2 right-2 bg-slate-900 border border-slate-600 rounded p-2 text-xs z-50 max-w-xs"
  >
    <div class="font-bold mb-1">
      Debug
    </div>
    <div class="flex flex-col gap-1">
      <button
        class="px-2 py-0.5 bg-slate-700 rounded"
        @click="skip(60)"
      >
        +1 min
      </button>
      <button
        class="px-2 py-0.5 bg-slate-700 rounded"
        @click="skip(3600)"
      >
        +1 hour
      </button>
      <button
        class="px-2 py-0.5 bg-slate-700 rounded"
        @click="grant"
      >
        +1000 pts
      </button>
      <button
        class="px-2 py-0.5 bg-slate-700 rounded"
        @click="unlockAll"
      >
        Unlock all upgrades
      </button>
      <button
        class="px-2 py-0.5 bg-slate-700 rounded"
        @click="unlockL1"
      >
        Unlock L1 (Page Press)
      </button>
      <button
        class="px-2 py-0.5 bg-slate-700 rounded"
        @click="resetSave"
      >
        Reset save
      </button>
      <button
        class="px-2 py-0.5 bg-slate-700 rounded"
        @click="checkWord"
      >
        Check word
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useGame, setAutosave } from "../engine/state";
import * as dict from "../engine/dictionary";

const show = ref(new URLSearchParams(location.search).has("debug"));
const game = useGame();

function skip(sec: number) {
  for (let i = 0; i < sec; i++) game.tick();
}
function grant() {
  game.points = game.points.add(1000);
}
function unlockAll() {
  game.points = game.points.add(1_000_000_000);
  for (const k of Object.keys(game.upgrades)) {
    while (game.level(k) < game.maxLevel(k) && game.cost(k) <= game.points.toNumber()) {
      const currentLevel = game.level(k);
      game.buy(k);
      if (game.level(k) === currentLevel) break;
    }
  }
}
function unlockL1() {
  game.shardNodes = new Set(["primer", "pagePress"]);
  game.save();
  alert("L1 unlocked - Page Press purchased");
}
function resetSave() {
  setAutosave(false);
  localStorage.removeItem("lexinc-save");
  sessionStorage.removeItem("lexinc-save");
  location.reload();
}
function checkWord() {
  const w = prompt("word?");
  if (w) alert(w + " => " + (dict.isWord(w) ? "valid" : "invalid"));
}
</script>
