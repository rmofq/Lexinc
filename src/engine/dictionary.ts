/// <reference types="vite/client" />
// Dictionary loading and validation.
let cleanSet: Set<string> | null = null;
let extraSet: Set<string> | null = null;
let rawUnlocked = false;

export function isWord(w: string): boolean {
  const low = w.toLowerCase();
  if (cleanSet?.has(low)) return true;
  if (rawUnlocked && extraSet?.has(low)) return true;
  return false;
}

export function isWordWithWildcards(w: string): boolean {
  const low = w.toLowerCase();
  const first = low.indexOf("?");
  if (first === -1) return isWord(low);
  if (low.indexOf("?", first + 1) !== -1) return false;
  for (let c = 97; c <= 122; c++) {
    const cand = low.slice(0, first) + String.fromCharCode(c) + low.slice(first + 1);
    if (isWord(cand)) return true;
  }
  return false;
}

export function isRawOnly(w: string): boolean {
  return extraSet !== null && extraSet.has(w.toLowerCase());
}

async function loadFromWorker(url: string): Promise<string[]> {
  const worker = new Worker(new URL("./dictWorker.ts", import.meta.url), { type: "module" });
  return new Promise((resolve, reject) => {
    worker.onmessage = (e: MessageEvent<{ words: string[] }>) => {
      resolve(e.data.words);
      worker.terminate();
    };
    worker.onerror = (err) => {
      worker.terminate();
      reject(err);
    };
    worker.postMessage({ url });
  });
}

export async function loadClean(url = `${import.meta.env.BASE_URL}data/clean.txt`): Promise<void> {
  try {
    const words = await loadFromWorker(url);
    cleanSet = new Set(words);
    return;
  } catch (e) {
    console.error("loadClean failed:", e);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    cleanSet = new Set(text.split(/\r?\n/).filter(Boolean));
  }
}
export function loadCleanFromText(text: string): void {
  cleanSet = new Set(text.split(/\r?\n/).filter(Boolean));
}

export function loadExtraFromText(text: string): void {
  extraSet = new Set(text.split(/\r?\n/).filter(Boolean));
}

export async function loadExtra(url = `${import.meta.env.BASE_URL}data/extra.txt`): Promise<void> {
  try {
    const words = await loadFromWorker(url);
    extraSet = new Set(words);
    return;
  } catch {
    const res = await fetch(url);
    const text = await res.text();
    extraSet = new Set(text.split(/\r?\n/).filter(Boolean));
  }
}

export function unlockRaw() {
  rawUnlocked = true;
}
export function lockRaw() {
  rawUnlocked = false;
}
export function isRawUnlocked() {
  return rawUnlocked;
}
export function cleanSize() {
  return cleanSet?.size ?? 0;
}
export function extraSize() {
  return extraSet?.size ?? 0;
}

export function sampleWord(minLen = 2, maxLen = 3): string | null {
  if (!cleanSet || cleanSet.size === 0) return "an";
  const candidates = [...cleanSet].filter((w) => w.length >= minLen && w.length <= maxLen);
  if (candidates.length === 0) return "an";
  return candidates[Math.floor(Math.random() * candidates.length)];
}

