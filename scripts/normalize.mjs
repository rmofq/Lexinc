import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CLEAN_IN = path.join(ROOT, "public", "data", "scowl_95_clean.txt");
const RAW_IN = path.join(ROOT, "public", "data", "scowl_95_raw.txt");
const OUT_DIR = path.join(ROOT, "public", "data");

function norm(s) {
  s = s.trim().toLowerCase();
  if (s.endsWith("'s") || s.endsWith("\u2019s")) return null;
  s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  s = s.replace(/['\u2019\-.]/g, "");
  if (!/^[a-z]{2,45}$/.test(s)) return null;
  return s;
}

function dedupe(arr) {
  return [...new Set(arr)];
}

const cleanRaw = fs.readFileSync(CLEAN_IN, "utf8").split(/\r?\n/).filter(Boolean);
const rawRaw = fs.readFileSync(RAW_IN, "utf8").split(/\r?\n/).filter(Boolean);

const cleanNorm = dedupe(cleanRaw.map(norm).filter(Boolean));
const rawNorm = dedupe(rawRaw.map(norm).filter(Boolean));
const cleanSet = new Set(cleanNorm);
const extraNorm = rawNorm.filter((w) => !cleanSet.has(w));

fs.writeFileSync(path.join(OUT_DIR, "clean.txt"), cleanNorm.join("\n") + "\n");
fs.writeFileSync(path.join(OUT_DIR, "extra.txt"), extraNorm.join("\n") + "\n");

console.log("clean:", cleanNorm.length, "extra:", extraNorm.length, "raw-only:", extraNorm.length);
let maxClean = 0, maxExtra = 0;
for (const w of cleanNorm) if (w.length > maxClean) maxClean = w.length;
for (const w of extraNorm) if (w.length > maxExtra) maxExtra = w.length;
console.log("longest clean:", maxClean);
console.log("longest extra:", maxExtra);
