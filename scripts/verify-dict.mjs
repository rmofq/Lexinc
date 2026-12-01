import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATA = path.join(ROOT, "public", "data");

function norm(s) {
  s = s.trim().toLowerCase();
  if (s.endsWith("'s") || s.endsWith("\u2019s")) return null;
  s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  s = s.replace(/['\u2019\-.]/g, "");
  if (!/^[a-z]{2,45}$/.test(s)) return null;
  return s;
}

const clean = fs.readFileSync(path.join(DATA, "clean.txt"), "utf8").split(/\r?\n/).filter(Boolean);
const extra = fs.readFileSync(path.join(DATA, "extra.txt"), "utf8").split(/\r?\n/).filter(Boolean);

// recompute from sources for cross-check
const cleanSrc = fs.readFileSync(path.join(ROOT, "data-src", "scowl_95_clean.txt"), "utf8").split(/\r?\n/).filter(Boolean);
const rawSrc = fs.readFileSync(path.join(ROOT, "data-src", "scowl_95_raw.txt"), "utf8").split(/\r?\n/).filter(Boolean);

const cleanNorm = [...new Set(cleanSrc.map(norm).filter(Boolean))];
const rawNorm = [...new Set(rawSrc.map(norm).filter(Boolean))];
const cleanSet = new Set(cleanNorm);
const extraNorm = rawNorm.filter((w) => !cleanSet.has(w));

let poss = 0, step6 = 0, gt45 = 0;
for (const w of rawSrc) {
  const s = w.trim().toLowerCase();
  if (s.endsWith("'s") || s.endsWith("\u2019s")) { poss++; continue; }
  const n = norm(w);
  if (n === null) {
    step6++;
    const base = w.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['\u2019\-.]/g, "");
    if (/^[a-z]+$/.test(base) && base.length > 45) gt45++;
  }
}

const rawSet = new Set(rawNorm);
const cleanMissing = cleanNorm.filter((w) => !rawSet.has(w)).length;

let maxClean = 0;
for (const w of cleanNorm) if (w.length > maxClean) maxClean = w.length;

const checks = [
  ["clean.txt count", clean.length, cleanNorm.length],
  ["extra.txt count", extra.length, extraNorm.length],
  ["raw normalized unique", rawNorm.length, 487328],
  ["clean normalized unique", cleanNorm.length, 425950],
  ["raw-only", extraNorm.length, 61378],
  ["clean missing from raw", cleanMissing, 0],
  ["rejected by 's rule", poss, 145789],
  ["rejected at step 6", step6, 58],
  ["a-z-only over 45", gt45, 1],
  ["longest clean", maxClean, 45],
];

let ok = true;
for (const [name, got, exp] of checks) {
  const status = got === exp ? "PASS" : "FAIL";
  if (got !== exp) ok = false;
  console.log(`${status}: ${name} = ${got} (expected ${exp})`);
}
console.log(ok ? "ALL CHECKS PASS" : "FAILURES PRESENT");
process.exit(ok ? 0 : 1);
