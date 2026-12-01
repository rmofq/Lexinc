self.onmessage = async (e: MessageEvent<{ url: string }>) => {
  const { url } = e.data;
  const res = await fetch(url);
  const text = await res.text();
  const words = text.split(/\r?\n/).filter(Boolean);
  self.postMessage({ words });
};
export {};