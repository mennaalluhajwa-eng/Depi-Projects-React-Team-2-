import { API_BASE, extractUrl } from "./api";
import { chunkPages, splitParagraphs, isArabic } from "./text";

export const MAX_BYTES = 20 * 1024 * 1024;
const NOT_CONNECTED = "Backend not connected. Website import requires Clarity Studio’s API. You can still open PDF or TXT files or paste text.";

function fileKind(file) {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) return "pdf";
  if (name.endsWith(".txt")) return "txt";
  if (!name.includes(".")) return { "application/pdf": "pdf", "text/plain": "txt" }[file.type];
}

export function validateFile(file) {
  if (!fileKind(file)) return "Unsupported file type. Please choose a PDF or TXT file.";
  if (file.size === 0) return "This file is empty.";
  if (file.size > MAX_BYTES) return "This file is larger than 20 MB. Please choose a smaller one.";
  return null;
}

export function readFileWithProgress(file, onProgress = () => {}) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    reader.onerror = () => reject(new Error("The file could not be read. Try again."));
    reader.onload = () => resolve(reader.result);
    fileKind(file) === "txt" ? reader.readAsText(file) : reader.readAsArrayBuffer(file);
  });
}

function documentBase(title, tags) {
  return { id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, title, updated: Date.now(), progress: 0, tags };
}

export function buildPastedDocument(title, body) {
  const paragraphs = splitParagraphs(body);
  return {
    ...documentBase(title, ["Pasted text"]),
    type: "txt",
    lang: isArabic(paragraphs.join(" ")) ? "ar" : "en",
    pages: chunkPages(paragraphs),
  };
}

export async function buildDocument(file, content, onProgress) {
  const base = documentBase(file.name.replace(/\.[^.]+$/, "") || file.name, ["Uploaded"]);
  if (fileKind(file) === "txt") {
    const paragraphs = splitParagraphs(content);
    if (!paragraphs.length) throw new Error("No readable text was found in this file.");
    return { ...base, type: "txt", lang: isArabic(paragraphs.join(" ")) ? "ar" : "en", pages: chunkPages(paragraphs) };
  }
  let pages;
  try {
    const { extractPdfPages } = await import("./pdf");
    pages = await extractPdfPages(content, onProgress);
  } catch (error) {
    if (error?.name === "PasswordException") throw new Error("This PDF is password-protected. Choose an unlocked copy.");
    throw new Error("This PDF could not be read. It may be damaged or may not be a valid PDF.");
  }
  return {
    ...base,
    type: "pdf",
    lang: pages.some(({ paragraphs }) => paragraphs.some((p) => isArabic(p))) ? "ar" : "en",
    fileUrl: URL.createObjectURL(file),
    pages,
    noPdfText: pages.every(({ paragraphs }) => paragraphs.length === 0),
  };
}

export async function importFromUrl(url) {
  url = url.trim();
  let parsed;
  try {
    parsed = new URL(url);
    if (!/^https?:$/.test(parsed.protocol) || parsed.username || parsed.password) throw new Error();
  } catch {
    throw new Error("Enter a full web address starting with http:// or https://.");
  }
  if (!API_BASE) throw new Error(NOT_CONNECTED);

  let result;
  try {
    result = await extractUrl(url, AbortSignal.timeout(20000));
  } catch (error) {
    if (error.name === "TimeoutError") throw new Error("The website import timed out. Try again.");
    throw new Error(NOT_CONNECTED);
  }
  const { ok, status, data } = result;
  if (!ok) {
    if (status === 404 && data?.success !== false) throw new Error(NOT_CONNECTED);
    if (data?.success === false && typeof data.message === "string" && data.message.trim()) {
      throw new Error(data.message.trim());
    }
    const messages = {
      400: "The backend could not accept this URL. Check that it is a valid public webpage.",
      403: "This webpage blocked extraction or is not permitted.",
      413: "The webpage is too large to import. Try a shorter page.",
      422: "The webpage has no readable text or is not supported.",
      429: "Too many requests. Wait a moment and try again.",
    };
    if (messages[status]) throw new Error(messages[status]);
    if (status === 502 && data?.success === false) throw new Error("The backend could not reach that website. Try another public webpage.");
    if (data?.success !== false) throw new Error(NOT_CONNECTED);
    throw new Error("The backend could not import this website right now. Try again later.");
  }
  if (data?.success !== true || typeof data.data?.text !== "string") throw new Error(NOT_CONNECTED);
  const paragraphs = splitParagraphs(data.data.text);
  if (!paragraphs.length) throw new Error("No readable article text was returned for that page.");
  const title = typeof data.data.title === "string" ? data.data.title.trim() : "";
  return {
    ...documentBase(title || parsed.hostname, [parsed.hostname]),
    type: "web",
    lang: isArabic(paragraphs.join(" ")) ? "ar" : "en",
    pages: chunkPages(paragraphs),
  };
}
