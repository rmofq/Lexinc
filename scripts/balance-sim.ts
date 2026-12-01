import { readFileSync } from "node:fs";
import { createPinia, setActivePinia } from "pinia";
import { useGame, setAutosave } from "../src/engine/state";
import * as dict from "../src/engine/dictionary";
import { BALANCE } from "../src/engine/balance";

const DAYS = Number(process.env.DAYS ?? 7);
const ACTIVE_SEC = 3600;
const STEP_SEC = 30;
const WORDS_PER_STEP = 3;
const POINT_UPGRADES = ["grid", "tileValue", "lengthMult", "idleSpeed", "reroll", "wildcard"];
const PAGE_UPGRADES = ["multiplier", "idleAutomation", "unabridged"];

const text = readFileSync("public/data/clean.txt", "utf8");
dict.loadCleanFromText(text);
const byLen = new Map<number, string[]>();
for (const w of text.split(/\r?\n/)) {
  if (w.length < 2 || w.length > 5 || !/^[a-z]+$/.test(w)) continue;
  const arr = byLen.get(w.length) ?? [];
  arr.push(w);
  byLen.set(w.length, arr);
}

setAutosave(false);
setActivePinia(createPinia());
const g = useGame();
g.regenerate();

let seed = 12345;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const pick = <T>(a: T[]): T => a[Math.floor(rnd() * a.length)];

function submitWord() {
  const len = Math.min(3 + Math.floor(rnd() * 3), g.rows * g.cols);
  const w = pick(byLen.get(len) ?? byLen.get(2) ?? []);
  const idx = Array.from({ length: g.rows * g.cols }, (_, i) => i).sort(() => rnd() - 0.5).slice(0, len);
  g.clear();
  idx.forEach((t, k) => { g.tiles[t] = w[k].toUpperCase(); });
  idx.forEach((t) => g.select(t));
  g.submit();
}

function spendPoints() {
  for (let guard = 0; guard < 300; guard++) {
    const opts: { cost: number; act: () => void }[] = [];
    if (g.idleGrids < BALANCE.caps.idleGrids) opts.push({ cost: g.cost("idleGrids"), act: () => g.buyIdleGrid() });
    for (let i = 0; i < g.idleGrids; i++) {
      if ((g.idleGridLevels[i] ?? 0) < BALANCE.caps.intelligence) {
        opts.push({ cost: g.costGridIntelligence(i), act: () => g.upgradeGridIntelligence(i) });
      }
    }
    for (const id of POINT_UPGRADES) {
      if (g.level(id) < g.maxLevel(id)) opts.push({ cost: g.cost(id), act: () => g.buy(id) });
    }
    const ok = opts.filter((o) => Number.isFinite(o.cost) && g.points.gte(o.cost)).sort((a, b) => a.cost - b.cost);
    if (ok.length === 0) return;
    ok[0].act();
  }
}

function spendPages() {
  for (let guard = 0; guard < 50; guard++) {
    const ok = PAGE_UPGRADES
      .filter((id) => g.pagesLevel(id) < g.maxLevel(id))
      .map((id) => ({ id, c: g.pagesCost(id) }))
      .filter((o) => Number.isFinite(o.c) && g.pages.gte(o.c))
      .sort((a, b) => a.c - b.c);
    if (ok.length === 0) return;
    g.buyPagesUpgrade(ok[0].id);
  }
}

function settle() {
  for (let k = 0; k < 10; k++) {
    if (g.canPrestige()) { g.prestige(); }
    spendPoints();
    spendPages();
    if (!g.canPrestige()) return;
  }
}

function contentComplete(): boolean {
  const caps = BALANCE.caps;
  return g.level("grid") >= g.maxLevel("grid")
    && g.idleGrids >= caps.idleGrids
    && g.idleGridLevels.slice(0, g.idleGrids).every((l) => l >= caps.intelligence)
    && ["tileValue", "lengthMult", "idleSpeed", "reroll", "wildcard"].every((id) => g.level(id) >= g.maxLevel(id))
    && PAGE_UPGRADES.every((id) => g.pagesLevel(id) >= g.maxLevel(id));
}

let activeSec = 0;
let firstPublishMin: number | null = null;
let completeDay: number | null = null;
const lines: string[] = [
  "day  publishes  threshold    pages  idle/s  grid   idleG  intelAvg  words  complete",
];
for (let day = 1; day <= DAYS; day++) {
  if (day > 1) g.idleTick(BALANCE.offlineCapSeconds);
  settle();
  for (let s = 0; s < ACTIVE_SEC / STEP_SEC; s++) {
    g.idleTick(STEP_SEC);
    for (let k = 0; k < WORDS_PER_STEP; k++) submitWord();
    activeSec += STEP_SEC;
    settle();
    if (firstPublishMin === null && g.publishCount > 0) firstPublishMin = activeSec / 60;
  }
  const intelAvg = g.idleGrids > 0 ? g.idleGridLevels.slice(0, g.idleGrids).reduce((a, b) => a + b, 0) / g.idleGrids : 0;
  const complete = contentComplete();
  if (complete && completeDay === null) completeDay = day;
  lines.push([
    String(day).padEnd(4),
    String(g.publishCount).padEnd(11),
    g.publishThreshold().toExponential(1).padEnd(12),
    g.pages.toString().padEnd(6),
    g.idleRatePerSec.toFixed(1).padEnd(7),
    `${g.rows}x${g.cols}`.padEnd(6),
    String(g.idleGrids).padEnd(6),
    intelAvg.toFixed(1).padEnd(9),
    String(g.totalWords).padEnd(6),
    complete ? "yes" : "no",
  ].join(" "));
}
lines.push("");
lines.push(`first publish: ${firstPublishMin === null ? "never" : firstPublishMin.toFixed(1) + " active min"}`);
lines.push(`content complete: ${completeDay === null ? "not within sim" : "day " + completeDay}`);
lines.push(`levels: ${["grid", "tileValue", "lengthMult", "idleSpeed", "reroll", "wildcard"].map((id) => `${id}=${g.level(id)}`).join(" ")}`);
lines.push(`pages: ${PAGE_UPGRADES.map((id) => `${id}=${g.pagesLevel(id)}`).join(" ")}`);
console.log(lines.join("\n"));
