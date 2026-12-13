export const DEFAULTS = {
  theme: "light",
  colorMode: "default",
  brightness: 100,
  fontSize: 19,
  lineHeight: 1.8,
  letterSpacing: 0,
  uiScale: 100,
  fontFamily: "default",
  largerButtons: false,
  simplified: false,
  readingSpeed: 1,
  language: "en",
  voices: { en: "", ar: "" },
  focus: { bionic: false, line: false, ruler: false, paragraph: false, dim: false },
};

const THEMES = new Set(["light", "dark", "contrast", "xcontrast"]);
const COLOR_MODES = new Set(["default", "protanopia", "deuteranopia", "tritanopia"]);
const FONT_FAMILIES = new Set(["default", "atkinson", "serif"]);
const LANGUAGES = new Set(["en", "ar"]);
const SPEEDS = new Set([0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]);

const clamp = (value, min, max, fallback) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

/**
 * Normalizes any partial/unknown preferences payload into the exact 14-field
 * Clarity Studio Preferences structure with nested `voices` and `focus`.
 */
export function normalizePreferences(raw) {
  const p = raw && typeof raw === "object" ? raw : {};
  const voices = p.voices && typeof p.voices === "object" ? p.voices : {};
  const focus = p.focus && typeof p.focus === "object" ? p.focus : {};

  const readingSpeed = Number(p.readingSpeed);

  return {
    theme: THEMES.has(p.theme) ? p.theme : DEFAULTS.theme,
    colorMode: COLOR_MODES.has(p.colorMode) ? p.colorMode : DEFAULTS.colorMode,
    brightness: Math.round(clamp(p.brightness, 60, 120, DEFAULTS.brightness)),
    fontSize: Math.round(clamp(p.fontSize, 14, 36, DEFAULTS.fontSize)),
    lineHeight: Number(clamp(p.lineHeight, 1.2, 2.6, DEFAULTS.lineHeight).toFixed(1)),
    letterSpacing: Number(clamp(p.letterSpacing, 0, 0.2, DEFAULTS.letterSpacing).toFixed(2)),
    uiScale: Math.round(clamp(p.uiScale, 90, 150, DEFAULTS.uiScale) / 5) * 5,
    fontFamily: FONT_FAMILIES.has(p.fontFamily) ? p.fontFamily : DEFAULTS.fontFamily,
    largerButtons: typeof p.largerButtons === "boolean" ? p.largerButtons : DEFAULTS.largerButtons,
    simplified: typeof p.simplified === "boolean" ? p.simplified : DEFAULTS.simplified,
    readingSpeed: SPEEDS.has(readingSpeed) ? readingSpeed : DEFAULTS.readingSpeed,
    language: LANGUAGES.has(p.language) ? p.language : DEFAULTS.language,
    voices: {
      en: typeof voices.en === "string" ? voices.en : DEFAULTS.voices.en,
      ar: typeof voices.ar === "string" ? voices.ar : DEFAULTS.voices.ar,
    },
    focus: {
      bionic: typeof focus.bionic === "boolean" ? focus.bionic : DEFAULTS.focus.bionic,
      line: typeof focus.line === "boolean" ? focus.line : DEFAULTS.focus.line,
      ruler: typeof focus.ruler === "boolean" ? focus.ruler : DEFAULTS.focus.ruler,
      paragraph: typeof focus.paragraph === "boolean" ? focus.paragraph : DEFAULTS.focus.paragraph,
      dim: typeof focus.dim === "boolean" ? focus.dim : DEFAULTS.focus.dim,
    },
  };
}

export function serializePreferences(prefs) {
  return normalizePreferences(prefs);
}

export function prefsEqual(a, b) {
  const x = normalizePreferences(a);
  const y = normalizePreferences(b);
  return (
    x.theme === y.theme &&
    x.colorMode === y.colorMode &&
    x.brightness === y.brightness &&
    x.fontSize === y.fontSize &&
    x.lineHeight === y.lineHeight &&
    x.letterSpacing === y.letterSpacing &&
    x.uiScale === y.uiScale &&
    x.fontFamily === y.fontFamily &&
    x.largerButtons === y.largerButtons &&
    x.simplified === y.simplified &&
    x.readingSpeed === y.readingSpeed &&
    x.language === y.language &&
    x.voices.en === y.voices.en &&
    x.voices.ar === y.voices.ar &&
    x.focus.bionic === y.focus.bionic &&
    x.focus.line === y.focus.line &&
    x.focus.ruler === y.focus.ruler &&
    x.focus.paragraph === y.focus.paragraph &&
    x.focus.dim === y.focus.dim
  );
}
