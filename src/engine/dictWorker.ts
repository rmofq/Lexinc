self.onmessage = async (e: MessageEvent<{ url: string }>) => {
  const { url } = e.data;
  const res = await fetch(url);
  if (!res.ok) throw new Error("HTTP " + res.status);
  const text = await res.text();
  const words = text.split(/\r?\n/).filter(Boolean);
  self.postMessage({ words });
};
export {};
