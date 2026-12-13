import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

GlobalWorkerOptions.workerSrc = workerUrl;
const assetRoot = new URL(`${import.meta.env.BASE_URL}pdf-assets/`, window.location.href);
const assetDir = (name) => new URL(`${name}/`, assetRoot).href;

export function openPdf(source) {
  return getDocument({
    ...source,
    cMapUrl: assetDir("cmaps"),
    cMapPacked: true,
    standardFontDataUrl: assetDir("standard_fonts"),
    wasmUrl: assetDir("wasm"),
    iccUrl: assetDir("iccs"),
    enableXfa: false,
  });
}

// PDF text is laid-out glyphs, not semantic paragraphs. Keep the PDF.js
// content order and use line breaks, vertical gaps and direction changes.
function joinLine(items) {
  // Some PDF generators emit Arabic as individual positioned glyphs in visual
  // (left-to-right) order, while PDF.js already gives logical order within a run.
  // Reorder those fragmented, monotonically positioned RTL runs, not their characters.
  const rtlFragments = items.filter((item) => item.dir === "rtl" && item.str.trim());
  const shortFragments = rtlFragments.filter((item) => [...item.str.trim()].length <= 2);
  const reverseFragments = rtlFragments.length >= 4 && shortFragments.length >= rtlFragments.length * 0.7 &&
    rtlFragments.length === items.filter((item) => item.str.trim()).length &&
    rtlFragments.every((item, i) => i === 0 || item.transform[4] >= rtlFragments[i - 1].transform[4]);
  if (reverseFragments) return [...items].reverse().map((item) => item.str).join("").normalize("NFKC").trim();

  let line = "";
  let previous;
  for (const item of items) {
    if (previous && item.dir !== "rtl" && previous.dir !== "rtl" && !/\s$/.test(line) && !/^\s/.test(item.str)) {
      const edge = previous.transform[4] + previous.width;
      if (Math.abs(item.transform[4] - edge) > (item.height || 10) * 0.24) line += " ";
    }
    line += item.str;
    previous = item;
  }
  return /\p{Script=Arabic}/u.test(line) ? line.normalize("NFKC").trim() : line.trim();
}

export function paragraphsFromItems(items) {
  const paragraphs = [];
  const lines = [];
  let fragments = [];
  let pendingBreak = false;
  let previous = null;

  const finishLine = () => {
    const line = joinLine(fragments);
    if (line) lines.push(line);
    fragments = [];
  };
  const finishParagraph = () => {
    finishLine();
    if (lines.length) paragraphs.push(lines.splice(0).join(" "));
  };

  for (const item of items) {
    if (typeof item.str !== "string") continue;
    if (!item.str.trim()) {
      if (item.hasEOL) pendingBreak = true;
      else if (fragments.length && item.str) fragments.push(item);
      continue;
    }
    if (previous) {
      const dy = Math.abs(item.transform[5] - previous.transform[5]);
      const size = item.height || 10;
      const previousSize = previous.height || 10;
      const scale = Math.min(size, previousSize);
      const newLine = pendingBreak || dy > scale * 0.65;
      if (dy > scale * 1.85 || (newLine && (item.dir !== previous.dir || Math.max(size, previousSize) > scale * 1.45))) finishParagraph();
      else if (newLine) finishLine();
    }
    fragments.push(item);
    pendingBreak = item.hasEOL;
    previous = item;
  }
  finishParagraph();
  return paragraphs;
}

export async function extractPdfPages(data, onProgress = () => {}) {
  const task = openPdf({ data: new Uint8Array(data) });
  try {
    const pdf = await task.promise;
    const pages = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      const { items } = await page.getTextContent();
      pages.push({ paragraphs: paragraphsFromItems(items) });
      page.cleanup();
      onProgress(n / pdf.numPages);
    }
    return pages;
  } finally {
    await task.destroy().catch(() => {});
  }
}
