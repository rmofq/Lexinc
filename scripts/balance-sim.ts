import { readFileSync } from "node:fs";
import { createPinia, setActivePinia } from "pinia";
import { SHARD_NODES, setAutosave, useGame } from "../src/engine/state";
import * as dict from "../src/engine/dictionary";
import { BALANCE } from "../src/engine/balance";

const DAYS = Number(process.env.DAYS ?? process.argv[2] ?? 5);
const ACTIVE_HOURS = Number(process.env.ACTIVE_HOURS ?? process.argv[3] ?? 4);
const ACTIVE_SEC = 3600 * ACTIVE_HOURS;
const STEP_SEC = 30;
const WORDS_PER_STEP = 4;
const WORD_GAP_SEC = STEP_SEC / WORDS_PER_STEP;
const POINT_UPGRADES = ["grid", "tileValue", "lengthMult", "idleSpeed", "reroll", "wildcard"];
const PAGE_UPGRADES = ["pageGain", "multiplier", "idleAutomation", "unabridged"];

const text = readFileSync("public/data/clean.txt", "utf8");
dict.loadCleanFromText(text);
const byLen = new Map<number, string[]>();
for (const w of text.split(/\r?\n/)) {
  if (w.length < 2 || w.length > 12 || !/^[a-z]+$/.test(w)) continue;
  const arr = byLen.get(w.length) ?? [];
  arr.push(w);
  byLen.set(w.length, arr);
}

setAutosave(false);
setActivePinia(createPinia());
const g = useGame();
g.regenerate();
g.startChallenge("unrestricted");
g.completeChallenge();

let seed = 12345;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const pick = <T>(a: T[]): T => a[Math.floor(rnd() * a.length)];

let activePoints = 0;
let idlePoints = 0;

function submitWord() {
  const before = Number(g.points.toString());
  const maxLen = Math.min(Math.floor((g.rows * g.cols) / 3), 45);
  const baseLen = 3 + Math.floor(rnd() * 3) + Math.floor(g.level("grid") / 2);
  let len = Math.min(baseLen, maxLen);
  while (len >= 2 && (!byLen.has(len) || byLen.get(len)!.length === 0)) len--;
  const w = pick(byLen.get(len) ?? byLen.get(2) ?? []);
  const idx = Array.from({ length: g.rows * g.cols }, (_, i) => i).sort(() => rnd() - 0.5).slice(0, w.length);
  g.clear();
  idx.forEach((t, k) => { g.tiles[t] = w[k].toUpperCase(); });
  idx.forEach((t) => g.select(t));
  g.submit();
  const after = Number(g.points.toString());
  activePoints += after - before;
}

function idleTickWithTracking(sec: number) {
  const before = Number(g.points.toString());
  g.idleTick(sec);
  const after = Number(g.points.toString());
  idlePoints += Math.max(0, after - before);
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

function spendShards() {
  for (let guard = 0; guard < SHARD_NODES.length; guard++) {
    const node = SHARD_NODES.find((candidate) => g.canPurchaseShardNode(candidate.id));
    if (!node) return;
    g.buyShardNode(node.id);
  }
}

spendShards();

function settle() {
  for (let k = 0; k < 10; k++) {
    if (g.canPrestige()) { g.prestige(); }
    spendPoints();
    spendPages();
    spendShards();
    if (!g.canPrestige()) return;
  }
}

function contentComplete(): boolean {
  const caps = BALANCE.caps;
  return g.level("grid") >= g.maxLevel("grid")
    && g.idleGrids >= caps.idleGrids
    && g.idleGridLevels.slice(0, g.idleGrids).every((l) => l >= caps.intelligence)
    && ["tileValue", "lengthMult", "idleSpeed", "reroll", "wildcard"].every((id) => g.level(id) >= g.maxLevel(id))
    && PAGE_UPGRADES.every((id) => g.pagesLevel(id) >= g.maxLevel(id))
    && SHARD_NODES.every((node) => g.isShardNodeOwned(node.id));
}

let activeSec = 0;
let firstPublishMin: number | null = null;
let completeDay: number | null = null;
const lines: string[] = [
  "day  publishes  threshold    pages  shards  idle/s  grid   idleG  intelAvg  words  nodes   complete",
];
for (let day = 1; day <= DAYS; day++) {
  if (day > 1) {
    idleTickWithTracking(BALANCE.offlineCapSeconds * BALANCE.offlineRate);
    g.startChallenge("unrestricted");
    g.completeChallenge();
    spendShards();
  }
  g.startDaily();
  idleTickWithTracking(WORD_GAP_SEC);
  submitWord();
  activeSec += WORD_GAP_SEC;
  spendShards();
  settle();
  for (let s = 0; s < ACTIVE_SEC / STEP_SEC; s++) {
    for (let k = 0; k < WORDS_PER_STEP; k++) {
      idleTickWithTracking(WORD_GAP_SEC);
      submitWord();
    }
    idleTickWithTracking(STEP_SEC - WORDS_PER_STEP * WORD_GAP_SEC);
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
    String(g.shards).padEnd(7),
    g.idleRatePerSec.toFixed(1).padEnd(7),
    `${g.rows}x${g.cols}`.padEnd(6),
    String(g.idleGrids).padEnd(6),
    intelAvg.toFixed(1).padEnd(9),
    String(g.totalWords).padEnd(6),
    `${SHARD_NODES.filter((node) => g.isShardNodeOwned(node.id)).length}/${SHARD_NODES.length}`.padEnd(7),
    complete ? "yes" : "no",
  ].join(" "));
}
lines.push("");
lines.push(`first publish: ${firstPublishMin === null ? "never" : firstPublishMin.toFixed(1) + " active min"}`);
lines.push(`content complete: ${completeDay === null ? "not within sim" : "day " + completeDay}`);
lines.push(`levels: ${["grid", "tileValue", "lengthMult", "idleSpeed", "reroll", "wildcard"].map((id) => `${id}=${g.level(id)}`).join(" ")}`);
lines.push(`pages: ${PAGE_UPGRADES.map((id) => `${id}=${g.pagesLevel(id)}`).join(" ")}`);
lines.push(`scenario: ${DAYS} days, ${ACTIVE_HOURS} active hours/day, one challenge/day, one daily word/day`);
lines.push(`Shard nodes: ${SHARD_NODES.filter((node) => g.isShardNodeOwned(node.id)).length}/${SHARD_NODES.length}`);
lines.push(`scenario: ${DAYS} days, ${ACTIVE_HOURS} active hours/day, one challenge/day, one daily word/day`);
const total = activePoints + idlePoints;
const activePct = total > 0 ? (activePoints / total * 100).toFixed(0) : "0";
const idlePct = total > 0 ? (idlePoints / total * 100).toFixed(0) : "0";
lines.push(`points: active=${activePoints.toExponential(2)} (${activePct}%)  idle=${idlePoints.toExponential(2)} (${idlePct}%)`);
console.log(lines.join("\n"));
