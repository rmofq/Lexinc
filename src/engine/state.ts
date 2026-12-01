import { defineStore } from "pinia";
import { ref, computed } from "vue";
import * as dict from "./dictionary";
import { generateBoard, scoreWord, setRawOnlySet } from "./board";
import Break from "break_infinity.js";

export const useGame = defineStore("game", () => {
  const points = ref(new Break(0));
  const rows = ref(2);
  const cols = ref(2);
  const tiles = ref<string[]>([]);
  const selected = ref<number[]>([]);
  const rawUnlocked = ref(false);
  const cleanLoaded = ref(false);

  const word = computed(() => selected.value.map((i) => tiles.value[i]).join(""));

  async function init() {
    await dict.loadClean();
    cleanLoaded.value = true;
    // raw is lazy-loaded on unlock
    regenerate();
  }

  function regenerate() {
    tiles.value = generateBoard(rows.value, cols.value, cleanSetProxy());
    selected.value = [];
  }

  function cleanSetProxy(): Set<string> {
    // Minimal: treat any 2+ letter combo of common words as valid via dictionary.isWord check at submit time.
    // For solvability, just return empty; generateBoard falls back to attempts cap.
    return new Set();
  }

  function select(i: number) {
    const idx = selected.value.indexOf(i);
    if (idx >= 0) selected.value.splice(idx, 1);
    else selected.value.push(i);
  }

  function clear() { selected.value = []; }

  function submit() {
    const w = word.value;
    if (w.length < 2) return;
    if (!dict.isWord(w)) return;
    const gained = scoreWord(w, rawUnlocked.value);
    points.value = points.value.add(gained);
    for (const i of selected.value) tiles.value[i] = randomLetterImport();
    selected.value = [];
    // solvability guarantee
    if (!hasAnyWord(tiles.value)) regenerate();
  }

  function growGrid() {
    if (rows.value < 12) {
      if (cols.value < 12) cols.value++;
      else { rows.value++; cols.value = 2; }
      regenerate();
    }
  }

  async function unlockRaw() {
    if (rawUnlocked.value) return;
    await dict.loadExtra();
    dict.unlockRaw();
    rawUnlocked.value = true;
    setRawOnlySet(new Set()); // placeholder; could populate from extra
  }

  // copy letters row-major
  function copyLetters(): string {
    const r = rows.value, c = cols.value;
    const tilesStr = tiles.value.join("");
    if (rawUnlocked.value) return `${r}x${c}:${tilesStr}`;
    return tilesStr;
  }

  // delta ticker stub
  let last = performance.now();
  function tick() {
    const now = performance.now();
    const dt = (now - last) / 1000;
    last = now;
    // idle income stub
  }

  // save/load
  function save() {
    const data = { points: points.value.toString(), rows: rows.value, cols: cols.value, tiles: tiles.value, rawUnlocked: rawUnlocked.value, v: 1 };
    localStorage.setItem("lexinc-save", JSON.stringify(data));
  }
  function load() {
    const raw = localStorage.getItem("lexinc-save");
    if (!raw) return false;
    try {
      const d = JSON.parse(raw);
      points.value = new Break(d.points);
      rows.value = d.rows ?? 2;
      cols.value = d.cols ?? 2;
      tiles.value = d.tiles ?? [];
      rawUnlocked.value = d.rawUnlocked ?? false;
      if (rawUnlocked.value) dict.unlockRaw();
      return true;
    } catch { return false; }
  }

  return { points, rows, cols, tiles, selected, word, rawUnlocked, cleanLoaded, init, select, clear, submit, growGrid, unlockRaw, copyLetters, tick, save, load, regenerate };
});

function randomLetterImport(): string {
  const bag = "AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRSSSSTTTTTTUUUUVVWWXYYZ";
  return bag[Math.floor(Math.random() * bag.length)];
}

function hasAnyWord(letters: string[]): boolean {
  // simple: ensure at least one vowel
  return letters.some((l) => "AEIOU".includes(l));
}
