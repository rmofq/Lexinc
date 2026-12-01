import { defineStore } from "pinia";
import { ref, computed } from "vue";
import * as dict from "./dictionary";
import Break from "break_infinity.js";
import { costCurve } from "./upgrades";

const TILE_VALUE: Record<string, number> = {
  A: 1,
  B: 3,
  C: 3,
  D: 2,
  E: 1,
  F: 4,
  G: 2,
  H: 4,
  I: 1,
  J: 8,
  K: 5,
  L: 1,
  M: 3,
  N: 1,
  O: 1,
  P: 3,
  Q: 10,
  R: 1,
  S: 1,
  T: 1,
  U: 1,
  V: 4,
  W: 4,
  X: 8,
  Y: 4,
  Z: 10,
};

let autosaveEnabled = true;
export function setAutosave(enabled: boolean) { autosaveEnabled = enabled; }

export const useGame = defineStore("game", () => {
  const points = ref(new Break(0));
  const pages = ref(new Break(0)); // prestige currency
  const rows = ref(2);
  const cols = ref(2);
  const tiles = ref<string[]>([]);
  const selected = ref<number[]>([]);
  const rawUnlocked = ref(false);
  const cleanLoaded = ref(false);
  const layer = ref(0); // 0 points, 1 publish, ...
  const upgrades = ref<Record<string, number>>({
    grid: 0,
    tileValue: 0,
    lengthMult: 0,
    reroll: 0,
    wildcard: 0,
    idleGrids: 1,
    idleSpeed: 0,
  });
  const idleGrids = ref(1);
  const lastTick = ref(performance.now());
  const totalWords = ref(0);
  const longestWord = ref("");
  const codex = ref<Set<string>>(new Set());

  const word = computed(() => selected.value.map((i) => tiles.value[i]).join(""));

  async function init() {
    await dict.loadClean();
    cleanLoaded.value = true;
    if (!load()) regenerate();
    lastTick.value = performance.now();
    requestAnimationFrame(loop);
  }

  function level(id: string): number {
    return upgrades.value[id] ?? 0;
  }
  function cost(id: string): number {
    const base: Record<string, number> = {
      grid: 10,
      tileValue: 25,
      lengthMult: 50,
      reroll: 100,
      wildcard: 200,
      idleGrids: 50,
      idleSpeed: 75,
    };
    const growth: Record<string, number> = {
      grid: 2.5,
      tileValue: 3,
      lengthMult: 4,
      reroll: 5,
      wildcard: 6,
      idleGrids: 2,
      idleSpeed: 2.5,
    };
    return costCurve(base[id] ?? 10, growth[id] ?? 2, level(id));
  }
  function buy(id: string) {
    const c = cost(id);
    if (points.value.lt(c)) return;
    points.value = points.value.sub(c);
    upgrades.value[id] = level(id) + 1;
    if (id === "grid") growGrid();
    if (id === "idleGrids") idleGrids.value++;
    save();
  }

  function regenerate() {
    tiles.value = generateBoard(rows.value, cols.value);
    selected.value = [];
  }

  function select(i: number) {
    const idx = selected.value.indexOf(i);
    if (idx >= 0) selected.value.splice(idx, 1);
    else selected.value.push(i);
  }
  function clear() {
    selected.value = [];
  }

  function submit() {
    const w = word.value;
    if (w.length < 2) return;
    if (!dict.isWord(w)) return;
    const gained = scoreWord(w, rawUnlocked.value, level("tileValue"), level("lengthMult"));
    points.value = points.value.add(gained);
    for (const i of selected.value) tiles.value[i] = randomLetterImport();
    selected.value = [];
    totalWords.value++;
    if (w.length > longestWord.value.length) longestWord.value = w;
    codex.value.add(w.toLowerCase());
    if (!hasAnyWord(tiles.value)) regenerate();
    save();
  }

  const GRID_STEPS: [number, number][] = (() => {
    const steps: [number, number][] = [[2, 2]];
    const cap = 12;
    while (true) {
      const [r, c] = steps[steps.length - 1];
      const cur = r * c;
      let best: [number, number] | null = null;
      let bestTiles = Infinity;
      for (let nr = r; nr <= cap; nr++) {
        for (let nc = Math.max(nr, 1); nc <= cap; nc++) {
          const t = nr * nc;
          if (t > cur && t < bestTiles) { bestTiles = t; best = [nr, nc]; }
        }
      }
      if (!best) break;
      steps.push(best);
      if (best[0] === cap && best[1] === cap) break;
    }
    return steps;
  })();

  function growGrid() {
    const idx = GRID_STEPS.findIndex(([r, c]) => r === rows.value && c === cols.value);
    const next = idx >= 0 ? idx + 1 : GRID_STEPS.length - 1;
    if (next < GRID_STEPS.length) {
      rows.value = GRID_STEPS[next][0];
      cols.value = GRID_STEPS[next][1];
      regenerate();
    }
  }

  async function unlockRaw() {
    if (rawUnlocked.value) return;
    await dict.loadExtra();
    dict.unlockRaw();
    rawUnlocked.value = true;
    save();
  }

  // idle income
  function idleTick(dt: number) {
    const n = idleGrids.value;
    const speed = 1 + level("idleSpeed") * 0.25;
    const income = n * 0.5 * speed * dt; // (guess)
    points.value = points.value.add(income);
  }

  function tick() {
    const now = performance.now();
    const dt = (now - lastTick.value) / 1000;
    lastTick.value = now;
    idleTick(dt);
    // boost from active? stub
  }

  function loop() {
    tick();
    requestAnimationFrame(loop);
  }

  // prestige: publish
  function canPrestige(): boolean {
    return points.value.gte(1000);
  }
  function prestige() {
    if (!canPrestige()) return;
    const gained = Math.floor(Math.log10(points.value.toNumber() + 1));
    pages.value = pages.value.add(gained);
    // reset
    points.value = new Break(0);
    rows.value = 2;
    cols.value = 2;
    upgrades.value = {
      grid: 0,
      tileValue: 0,
      lengthMult: 0,
      reroll: 0,
      wildcard: 0,
      idleGrids: 1,
      idleSpeed: 0,
    };
    idleGrids.value = 1;
    tiles.value = [];
    regenerate();
    layer.value = 1;
    save();
  }

  function copyLetters(): string {
    const r = rows.value,
      c = cols.value;
    const letters = tiles.value
      .map((t) => (t === "." ? null : t === "?" ? "?" : String(t).toLowerCase()))
      .filter((t): t is string => t !== null)
      .join("");
    return `${r}x${c}:${letters}`;
  }

  function migrateSave(d: Record<string, unknown>): Record<string, unknown> {
    const v = (d.v as number) ?? 0;
    if (v < 1) { d.v = 1; }
    return d;
  }

  function save() {
    if (!autosaveEnabled) return;
    const data = {
      points: points.value.toString(),
      pages: pages.value.toString(),
      rows: rows.value,
      cols: cols.value,
      tiles: tiles.value,
      rawUnlocked: rawUnlocked.value,
      upgrades: upgrades.value,
      idleGrids: idleGrids.value,
      totalWords: totalWords.value,
      longestWord: longestWord.value,
      codex: [...codex.value],
      layer: layer.value,
      lastSave: Date.now(),
      v: 1,
    };
    localStorage.setItem("lexinc-save", JSON.stringify(data));
  }
  function load(): boolean {
    const raw = localStorage.getItem("lexinc-save");
    if (!raw) return false;
    try {
      const d = migrateSave(JSON.parse(raw)) as Record<string, unknown>;
      points.value = new Break((d.points as string) ?? "0");
      pages.value = new Break((d.pages as string) ?? "0");
      rows.value = (d.rows as number) ?? 2;
      cols.value = (d.cols as number) ?? 2;
      tiles.value = (d.tiles as string[]) ?? [];
      rawUnlocked.value = (d.rawUnlocked as boolean) ?? false;
      if (rawUnlocked.value) { dict.unlockRaw(); }
      upgrades.value = (d.upgrades as Record<string, number>) ?? upgrades.value;
      idleGrids.value = (d.idleGrids as number) ?? 1;
      totalWords.value = (d.totalWords as number) ?? 0;
      longestWord.value = (d.longestWord as string) ?? "";
      codex.value = new Set((d.codex as string[]) ?? []);
      layer.value = (d.layer as number) ?? 0;
      // offline progress
      if (d.lastSave) {
        const dt = Math.min((Date.now() - (d.lastSave as number)) / 1000, 8 * 3600);
        if (dt > 0) {
          const n = idleGrids.value;
          const speed = 1 + (upgrades.value.idleSpeed ?? 0) * 0.25;
          const income = n * 0.5 * speed * dt;
          points.value = points.value.add(income);
        }
      }
      return true;
    } catch {
      return false;
    }
  }

  function exportSave(): string {
    return btoa(JSON.stringify({ points: points.value.toString(), pages: pages.value.toString(), rows: rows.value, cols: cols.value, tiles: tiles.value, rawUnlocked: rawUnlocked.value, upgrades: upgrades.value, idleGrids: idleGrids.value, totalWords: totalWords.value, longestWord: longestWord.value, codex: [...codex.value], layer: layer.value, v: 1 }));
  }
  function importSave(b64: string): boolean {
    try {
      const d = migrateSave(JSON.parse(atob(b64))) as Record<string, unknown>;
      points.value = new Break((d.points as string) ?? "0");
      pages.value = new Break((d.pages as string) ?? "0");
      rows.value = (d.rows as number) ?? 2;
      cols.value = (d.cols as number) ?? 2;
      tiles.value = (d.tiles as string[]) ?? [];
      rawUnlocked.value = (d.rawUnlocked as boolean) ?? false;
      if (rawUnlocked.value) { dict.unlockRaw(); }
      upgrades.value = (d.upgrades as Record<string, number>) ?? upgrades.value;
      idleGrids.value = (d.idleGrids as number) ?? 1;
      totalWords.value = (d.totalWords as number) ?? 0;
      longestWord.value = (d.longestWord as string) ?? "";
      codex.value = new Set((d.codex as string[]) ?? []);
      layer.value = (d.layer as number) ?? 0;
      save();
      return true;
    } catch { return false; }
  }

  return {
    points,
    pages,
    rows,
    cols,
    tiles,
    selected,
    word,
    rawUnlocked,
    cleanLoaded,
    upgrades,
    idleGrids,
    totalWords,
    longestWord,
    codex,
    layer,
    init,
    level,
    cost,
    buy,
    select,
    clear,
    submit,
    growGrid,
    unlockRaw,
    copyLetters,
    tick,
    save,
    load,
    exportSave,
    importSave,
    regenerate,
    canPrestige: () => points.value.gte(1000),
    prestige
  };
});

function randomLetterImport(): string {
  const bag =
    "AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRSSSSTTTTTTUUUUVVWWXYYZ";
  return bag[Math.floor(Math.random() * bag.length)];
}

function hasAnyWord(letters: string[]): boolean {
  const n = letters.length;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      if (dict.isWord(letters[i] + letters[j])) return true;
    }
  }
  return false;
}

export function generateBoard(rows: number, cols: number): string[] {
  const out: string[] = [];
  let attempts = 0;
  while (attempts < 100) {
    attempts++;
    out.length = 0;
    for (let i = 0; i < rows * cols; i++) out.push(randomLetterImport());
    if (hasAnyWord(out)) return out;
  }
  // plant a known valid word's letters into the first tiles
  const word = dict.sampleWord(2, Math.min(4, rows * cols)) ?? "an";
  out.length = 0;
  for (let i = 0; i < rows * cols; i++) {
    if (i < word.length) out.push(word[i].toUpperCase());
    else out.push(randomLetterImport());
  }
  return out;
}

function scoreWord(
  word: string,
  rawUnlocked: boolean,
  tileValueLevel: number,
  lengthLevel: number,
): number {
  const letters = word.toUpperCase().split("");
  const sum =
    letters.reduce((a, l) => a + (TILE_VALUE[l] ?? 1), 0) + tileValueLevel * letters.length;
  const lengthMult = Math.pow(word.length, 1.3 + lengthLevel * 0.1);
  const categoryMult = rawUnlocked && dict.isRawOnly(word) ? 1.5 : 1;
  return sum * lengthMult * categoryMult;
}
