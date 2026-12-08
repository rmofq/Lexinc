import { readFileSync } from "node:fs";
import { createPinia, setActivePinia } from "pinia";
import { SHARD_NODES, setAutosave, useGame } from "../src/engine/state";
import * as dict from "../src/engine/dictionary";
import { BALANCE } from "../src/engine/balance";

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

const SHARD_COUNT = SHARD_NODES.length;

function makeGame() {
  const g = useGame();
  g.regenerate();
  g.startChallenge("unrestricted");
  g.completeChallenge();
  spendShards(g);
  return g;
}

let seed = 12345;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const pick = <T>(a: T[]): T => a[Math.floor(rnd() * a.length)];

function spendPoints(g: ReturnType<typeof useGame>) {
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

function spendPages(g: ReturnType<typeof useGame>) {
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

function spendShards(g: ReturnType<typeof useGame>) {
  for (let guard = 0; guard < SHARD_COUNT; guard++) {
    const node = SHARD_NODES.find((candidate) => g.canPurchaseShardNode(candidate.id));
    if (!node) return;
    g.buyShardNode(node.id);
  }
}

function settle(g: ReturnType<typeof useGame>) {
  for (let k = 0; k < 10; k++) {
    if (g.canPrestige()) { g.prestige(); }
    spendPoints(g);
    spendPages(g);
    spendShards(g);
    if (!g.canPrestige()) return;
  }
}

function contentComplete(g: ReturnType<typeof useGame>): boolean {
  const caps = BALANCE.caps;
  return g.level("grid") >= g.maxLevel("grid")
    && g.idleGrids >= caps.idleGrids
    && g.idleGridLevels.slice(0, g.idleGrids).every((l) => l >= caps.intelligence)
    && ["tileValue", "lengthMult", "idleSpeed", "reroll", "wildcard"].every((id) => g.level(id) >= g.maxLevel(id))
    && PAGE_UPGRADES.every((id) => g.pagesLevel(id) >= g.maxLevel(id))
    && SHARD_NODES.every((node) => g.isShardNodeOwned(node.id));
}

interface SimResult {
  dayComplete: number | null;
  firstPublishMin: number | null;
  activePoints: number;
  idlePoints: number;
  gridLevel: number;
  pages: Record<string, number>;
  shardNodes: number;
  publishCount: number;
}

function runSimulation(days: number, activeHours: number, startSeed: number): SimResult {
  seed = startSeed;
  const g = makeGame();
  const activeSecPerDay = 3600 * activeHours;
  let activeSec = 0;
  let firstPublishMin: number | null = null;
  let activePoints = 0;
  let idlePoints = 0;

function submitWord() {
  const before = Number(g.points.toString());
  const maxLen = Math.min(Math.floor((g.rows * g.cols) / 3), 45);
  const r = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const lenBase = 3 + Math.floor(r() * 3) + Math.floor(g.level("grid") / 2);
  let len = Math.min(lenBase, maxLen);
    while (len >= 2 && (!byLen.has(len) || byLen.get(len)!.length === 0)) len--;
    const w = pick(byLen.get(len) ?? byLen.get(2) ?? []);
    const idx = Array.from({ length: g.rows * g.cols }, (_, i) => i).sort(() => r() - 0.5).slice(0, w.length);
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

  for (let day = 1; day <= days; day++) {
    if (day > 1) {
      idleTickWithTracking(BALANCE.offlineCapSeconds * BALANCE.offlineRate);
      g.startChallenge("unrestricted");
      g.completeChallenge();
      spendShards(g);
    }
    g.startDaily();
    idleTickWithTracking(WORD_GAP_SEC);
    submitWord();
    activeSec += WORD_GAP_SEC;
    spendShards(g);
    settle(g);
    for (let s = 0; s < activeSecPerDay / STEP_SEC; s++) {
      for (let k = 0; k < WORDS_PER_STEP; k++) {
        idleTickWithTracking(WORD_GAP_SEC);
        submitWord();
      }
      idleTickWithTracking(STEP_SEC - WORDS_PER_STEP * WORD_GAP_SEC);
      activeSec += STEP_SEC;
      settle(g);
      if (firstPublishMin === null && g.publishCount > 0) firstPublishMin = activeSec / 60;
    }
    if (contentComplete(g)) {
      return {
        dayComplete: day,
        firstPublishMin,
        activePoints,
        idlePoints,
        gridLevel: g.level("grid"),
        pages: Object.fromEntries(PAGE_UPGRADES.map(id => [id, g.pagesLevel(id)])),
        shardNodes: SHARD_NODES.filter((node) => g.isShardNodeOwned(node.id)).length,
        publishCount: g.publishCount,
      };
    }
  }

  return {
    dayComplete: null,
    firstPublishMin,
    activePoints,
    idlePoints,
    gridLevel: g.level("grid"),
    pages: Object.fromEntries(PAGE_UPGRADES.map(id => [id, g.pagesLevel(id)])),
    shardNodes: SHARD_NODES.filter((node) => g.isShardNodeOwned(node.id)).length,
    publishCount: g.publishCount,
  };
}

const PARALLEL_SIMS = Number(process.env.PARALLEL ?? process.argv[2] ?? 25);
const SIM_DAYS = Number(process.env.SIM_DAYS ?? process.argv[3] ?? 5);
const SIM_HOURS = Number(process.env.SIM_HOURS ?? process.argv[4] ?? 4);

const startTime = Date.now();

console.log(`Running ${PARALLEL_SIMS} parallel sims: ${SIM_DAYS} days, ${SIM_HOURS} active hrs/day\n`);

const results: SimResult[] = [];
for (let i = 0; i < PARALLEL_SIMS; i++) {
  results.push(runSimulation(SIM_DAYS, SIM_HOURS, i * 1000 + 12345));
}

const completed = results.filter(r => r.dayComplete !== null);
const avgDayComplete = completed.length > 0
  ? completed.reduce((a, r) => a + r.dayComplete!, 0) / completed.length
  : null;
const avgFirstPublish = completed.length > 0
  ? completed.reduce((a, r) => a + (r.firstPublishMin ?? 0), 0) / completed.length
  : null;
const totalActive = results.reduce((a, r) => a + r.activePoints, 0);
const totalIdle = results.reduce((a, r) => a + r.idlePoints, 0);
const totalPoints = totalActive + totalIdle;
const avgGridLevel = results.reduce((a, r) => a + r.gridLevel, 0) / PARALLEL_SIMS;
const avgShardNodes = results.reduce((a, r) => a + r.shardNodes, 0) / PARALLEL_SIMS;
const avgPublishCount = results.reduce((a, r) => a + r.publishCount, 0) / PARALLEL_SIMS;
const maxGridLevel = Math.max(...results.map(r => r.gridLevel));
const maxShardNodes = Math.max(...results.map(r => r.shardNodes));
const maxPublishCount = Math.max(...results.map(r => r.publishCount));

const elapsedMs = Date.now() - startTime;
const elapsedSec = (elapsedMs / 1000).toFixed(1);

console.log(`\n=== PARALLEL SIM RESULTS (${PARALLEL_SIMS} sims, ${elapsedSec}s) ===`);
console.log(`Completed: ${completed.length}/${PARALLEL_SIMS} within ${SIM_DAYS} days`);
console.log(`Avg day to complete: ${avgDayComplete?.toFixed(1) ?? "none"}`);
console.log(`Avg first publish: ${avgFirstPublish?.toFixed(1) ?? "never"} active min`);
console.log(`Avg grid level: ${avgGridLevel.toFixed(1)} (max: ${maxGridLevel}, layer5-gated at ${BALANCE.caps.grid ?? "N/A"})`);
console.log(`Grid level dist: ${results.map(r=>r.gridLevel).sort((a,b)=>a-b).join(", ")}`);
console.log(`Avg shard nodes: ${avgShardNodes.toFixed(1)}/${SHARD_COUNT} (max: ${maxShardNodes})`);
console.log(`Avg publishes: ${avgPublishCount.toFixed(1)} (max: ${maxPublishCount})`);
const activePct = totalPoints > 0 ? (totalActive / totalPoints * 100).toFixed(0) : "0";
const idlePct = totalPoints > 0 ? (totalIdle / totalPoints * 100).toFixed(0) : "0";
console.log(`Points: active=${totalActive.toExponential(2)} (${activePct}%)  idle=${totalIdle.toExponential(2)} (${idlePct}%)`);
console.log(`Pages: ${PAGE_UPGRADES.map(id => `${id}=${Math.round(results.reduce((a,r)=>a+r.pages[id],0)/PARALLEL_SIMS)} (max ${Math.max(...results.map(r=>r.pages[id]))})`).join(" ")}`);
console.log(`Scenario: ${SIM_DAYS} days, ${SIM_HOURS} active hours/day, ${PARALLEL_SIMS} parallel sims`);
