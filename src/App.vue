<template>
  <div class="h-full grid grid-cols-2 gap-4 p-4">
    <section class="rounded-xl border border-slate-700 p-3">
      <h2 class="text-lg font-bold mb-2">Idle Side</h2>
      <p class="text-sm text-slate-400">Coming soon.</p>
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
        <button class="px-3 py-1 rounded bg-indigo-600" @click="clear">Clear</button>
        <button class="px-3 py-1 rounded bg-emerald-600" @click="submit">Submit</button>
      </div>
      <p class="mt-2 text-sm">Word: <span class="font-mono">{{ selected.join("") }}</span></p>
      <p class="text-sm">Points: {{ points }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import Break from "break_infinity.js";

const cols = ref(2);
const rows = ref(2);
const tiles = ref<string[]>(["A", "B", "C", "D"]);
const selected = ref<number[]>([]);
const points = ref<Break>(new Break(0));

function select(i: number) {
  const idx = selected.value.indexOf(i);
  if (idx >= 0) selected.value.splice(idx, 1);
  else selected.value.push(i);
}

function clear() {
  selected.value = [];
}

function submit() {
  const word = selected.value.map((i) => tiles.value[i]).join("");
  if (word.length >= 2) {
    points.value = points.value.add(word.length);
    // replace used tiles
    for (const i of selected.value) {
      tiles.value[i] = randomLetter();
    }
    selected.value = [];
  }
}

const LETTERS = "AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRSSSSTTTTTTUUUUVVWWXYYZ";
function randomLetter(): string {
  return LETTERS[Math.floor(Math.random() * LETTERS.length)];
}
</script>
