<template>
  <div class="h-full grid grid-cols-2 gap-4 p-4">
    <section class="rounded-xl border border-slate-700 p-3 flex flex-col gap-2">
      <h2 class="text-lg font-bold">Idle Side</h2>
      <p class="text-sm text-slate-400">Coming in M5.</p>
      <p class="text-xs text-slate-500">Points: {{ points }}</p>
    </section>
    <section class="rounded-xl border border-slate-700 p-3 flex flex-col">
      <h2 class="text-lg font-bold mb-2">Active Board</h2>
      <div class="grid gap-1" :style="{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }">
        <button
          v-for="(t, i) in tiles"
          :key="i"
          class="aspect-square rounded bg-slate-800 hover:bg-slate-700 text-xl font-bold"
          @click="select(i)"
        >{{ t }}</button>
      </div>
      <div class="mt-3 flex gap-2">
        <button class="px-3 py-1 rounded bg-slate-600" @click="clear">Clear</button>
        <button class="px-3 py-1 rounded bg-emerald-600" @click="submit">Submit</button>
        <button class="px-3 py-1 rounded bg-indigo-600" @click="copyLetters">Copy letters</button>
      </div>
      <p class="mt-2 text-sm">Word: <span class="font-mono">{{ word }}</span></p>
      <p class="text-sm">Points: {{ points }}</p>
      <label class="mt-2 text-xs flex items-center gap-2">
        <input type="checkbox" v-model="cleanBoard" /> Clean board
      </label>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { useGame } from "./engine/state";

const game = useGame();
const { points, cols, tiles, word } = storeToRefs(game);
const cleanBoard = ref(false);

onMounted(() => { game.init(); });

function select(i: number) { game.select(i); }
function clear() { game.clear(); }
function submit() { game.submit(); }
function copyLetters() {
  navigator.clipboard.writeText(game.copyLetters()).catch(() => {});
}
</script>
