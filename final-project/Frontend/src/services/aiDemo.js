// Local, rule-based stand-in for the future AI service. It does NOT call a model.
import { isArabic, sentenceRanges } from "./text";

const sentences = (t) => sentenceRanges(t).map((r) => t.slice(r.start, r.end).trim()).filter(Boolean);

const SIMPLE = {
  approximately: "about",
  utilize: "use",
  individuals: "people",
  significantly: "a lot",
  comprehension: "understanding",
  emphasizes: "highlights",
  deficiency: "difficulty",
  noticeably: "clearly",
  automatically: "on its own",
  confidence: "trust",
  perception: "sense",
  typography: "text design",
  adjustments: "changes",
  fatigue: "tiredness",
  absorb: "take in",
};

export function simplifyText(text) {
  if (isArabic(text)) return sentences(text).join("\n");
  let out = text;
  Object.entries(SIMPLE).forEach(([k, v]) => (out = out.replace(new RegExp(`\\b${k}\\b`, "gi"), v)));
  return sentences(out)
    .flatMap((s) => (s.split(/\s+/).length > 22 ? s.split(/,\s+|;\s+|\s+which\s+/).map((p) => p.trim()) : [s]))
    .map((s) => (/[.!?]$/.test(s) ? s : `${s}.`))
    .join("\n");
}

export const explain = (text) => {
  const words = [...new Set((text.match(/[A-Za-z]{9,}/g) || []).map((w) => w.toLowerCase()))].slice(0, 3);
  return {
    text: `In plain terms:\n${simplifyText(text).split("\n").slice(0, 2).join(" ")}`,
    list: words.length ? words.map((w) => `"${w}" is a key term in this passage.`) : undefined,
  };
};

export const summarize = (paras) => ({
  text: "Summary (first idea of each paragraph):",
  list: paras.map((p) => sentences(p)[0]).filter(Boolean),
});

export const keyPoints = (paras) => ({
  text: "Key points:",
  list: paras
    .flatMap((p) => sentences(p))
    .sort((a, b) => b.length - a.length)
    .slice(0, 4),
});

export function ask(question, paras) {
  const terms = question
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 3);
  const scored = paras
    .flatMap((p) => sentences(p))
    .map((s) => ({ s, score: terms.filter((t) => s.toLowerCase().includes(t)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);
  if (!scored.length) return { text: "I could not find a passage that matches that question on this page. Try different keywords or another page." };
  return { text: "The closest passages in the document:", list: scored.map((x) => x.s) };
}

const GLOSSARY_AR = { reading: "القراءة", text: "النص", document: "المستند", accessible: "ميسّر", focus: "التركيز", listen: "الاستماع" };
const GLOSSARY_EN = { القراءة: "reading", النص: "text", المستند: "document", التركيز: "focus", الاستماع: "listen" };
export function translate(text, hint, toLang) {
  if (hint) return { text: hint, note: "Demo translation prepared for this sample document." };
  if (toLang === "ar") {
    const out = text.replace(/[A-Za-z]+/g, (w) => GLOSSARY_AR[w.toLowerCase()] || w);
    return { text: out, note: "Demo only: a tiny glossary was applied. Real translation needs the AI service." };
  }
  if (toLang === "en") {
    const out = text.replace(/\p{Script=Arabic}+/gu, (w) => GLOSSARY_EN[w] || w);
    return { text: out, note: "Demo only: a tiny glossary was applied. Real translation needs the AI service." };
  }
  return { text: text, note: "Demo only: no translation model is connected for this passage." };
}
