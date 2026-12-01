export function normalizeEntry(raw: string): string | null {
  let s = raw.trim().toLowerCase();
  if (s.endsWith("'s") || s.endsWith("\u2019s")) return null;
  s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  s = s.replace(/['\u2019\-.]/g, "");
  if (!/^[a-z]{2,45}$/.test(s)) return null;
  return s;
}
