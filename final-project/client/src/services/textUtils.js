const ARABIC_CHAR_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const LATIN_WORD_REGEX = /^[A-Za-zÀ-ÖØ-öø-ÿ0-9]+$/;

export const detectTextDirection = (text = '') => {
  const sample = text.slice(0, 600);
  const arabicMatches = (sample.match(/[\u0600-\u06FF]/g) || []).length;
  const latinMatches = (sample.match(/[A-Za-z]/g) || []).length;
  return arabicMatches > latinMatches ? 'rtl' : 'ltr';
};

export const hasArabicScript = (text = '') => ARABIC_CHAR_REGEX.test(text);

export const countWords = (text = '') => {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
};

export const estimateReadingMinutes = (text = '') => {
  const words = countWords(text);
  if (words === 0) return 0;
  return Math.max(1, Math.ceil(words / 180));
};

export const splitParagraphs = (text = '') => {
  if (!text || !text.trim()) return [];
  const normalized = text.replace(/\r\n/g, '\n').trim();
  const blocks = normalized.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  if (blocks.length > 1) return blocks;
  return normalized.split('\n').map((line) => line.trim()).filter(Boolean);
};

export const splitSentences = (paragraph = '') => {
  const parts = paragraph.match(/[^.!?؟\n]+[.!?؟]?(\s|$)/g);
  return parts ? parts.map((s) => s.trim()).filter(Boolean) : [paragraph];
};

/**
 * Splits a single token into [boldPrefix, rest] for Bionic Reading on Latin words.
 * Arabic words are returned unsplit so cursive letter joining is never broken.
 */
export const formatBionicToken = (token) => {
  if (!token || hasArabicScript(token)) {
    return { prefix: '', rest: token };
  }
  const match = token.match(/^([^A-Za-z0-9]*)([A-Za-z0-9]+)([^A-Za-z0-9]*)$/);
  if (!match) {
    return { prefix: '', rest: token };
  }
  const [, leading, core, trailing] = match;
  if (!LATIN_WORD_REGEX.test(core) || core.length <= 1) {
    return { prefix: '', rest: token };
  }
  const boldCount = core.length <= 3 ? 1 : core.length <= 6 ? 2 : Math.ceil(core.length * 0.42);
  return {
    leading,
    prefix: core.slice(0, boldCount),
    rest: core.slice(boldCount) + trailing,
  };
};

export const FONT_FAMILY_MAP = {
  manrope: "var(--font-main)",
  inter: "var(--font-sans)",
  serif: "var(--font-serif)",
  arabic: "var(--font-arabic)",
  legible: "var(--font-legible)",
};

export const LETTER_SPACING_MAP = {
  normal: '0em',
  relaxed: '0.025em',
  wide: '0.06em',
  extra: '0.1em',
};
