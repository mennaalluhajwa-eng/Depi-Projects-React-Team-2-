// Text helpers shared by the reader, audio player and AI demo.
export const isArabic = (s = "") => /\p{Script=Arabic}/u.test(s);

export function tokenize(text) {
  const out = [];
  const re = /\S+/g;
  let m;
  while ((m = re.exec(text))) out.push({ text: m[0], start: m.index, end: m.index + m[0].length });
  return out;
}

export function sentenceRanges(text) {
  const out = [];
  const re = /[^.!?؟۔]+[.!?؟۔]*\s*/g;
  let m;
  while ((m = re.exec(text))) out.push({ start: m.index, end: m.index + m[0].length });
  return out;
}

export function findMatches(text, query) {
  const q = query.trim();
  if (!q) return [];
  const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
  const out = [];
  let m;
  while ((m = re.exec(text))) {
    out.push({ start: m.index, end: m.index + m[0].length });
    if (m[0].length === 0) re.lastIndex++;
  }
  return out;
}

export function bionicSplit(word) {
  const n = Math.max(1, Math.ceil(word.length * 0.4));
  return [word.slice(0, n), word.slice(n)];
}

export function splitParagraphs(raw) {
  return raw
    .replace(/\r/g, "")
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);
}

export function chunkPages(paragraphs, size = 5) {
  const pages = [];
  for (let i = 0; i < paragraphs.length; i += size) pages.push({ paragraphs: paragraphs.slice(i, i + size) });
  return pages.length ? pages : [{ paragraphs: [""] }];
}

export function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export function timeAgo(ts) {
  const s = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  if (s < 60) return "Just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}
