const ALLOWED_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

const FRONTEND_TO_BACKEND_FONT = {
  manrope: 'default',
  legible: 'atkinson',
  serif: 'serif',
  inter: 'inter',
  arabic: 'arabic',
};

const BACKEND_TO_FRONTEND_FONT = {
  default: 'manrope',
  atkinson: 'legible',
  serif: 'serif',
  inter: 'inter',
  arabic: 'arabic',
};

// Matches actual CSS letter-spacing values in client/src/services/textUtils.js
const FRONTEND_TO_BACKEND_LETTER_SPACING = {
  normal: 0,
  relaxed: 0.025,
  wide: 0.06,
  extra: 0.1,
};

const LETTER_SPACING_POINTS = [
  { key: 'normal', value: 0 },
  { key: 'relaxed', value: 0.025 },
  { key: 'wide', value: 0.06 },
  { key: 'extra', value: 0.1 },
];

const clamp = (value, min, max, fallback) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

const nearestLetterSpacingKey = (numValue) => {
  const n = Number(numValue);
  if (!Number.isFinite(n)) return 'normal';
  let best = LETTER_SPACING_POINTS[0];
  let bestDiff = Math.abs(n - best.value);
  for (const point of LETTER_SPACING_POINTS) {
    const diff = Math.abs(n - point.value);
    if (diff < bestDiff) {
      best = point;
      bestDiff = diff;
    }
  }
  return best.key;
};

export const DEFAULT_BACKEND_META = {
  uiScale: 100,
  readingSpeed: 1,
  voices: { en: '', ar: '' },
};

export const toBackendPreferences = (frontendPrefs = {}, extraMeta = {}) => {
  const meta = {
    uiScale: clamp(extraMeta.uiScale, 90, 150, DEFAULT_BACKEND_META.uiScale),
    readingSpeed: ALLOWED_SPEEDS.includes(Number(extraMeta.readingSpeed))
      ? Number(extraMeta.readingSpeed)
      : DEFAULT_BACKEND_META.readingSpeed,
    voices: {
      en: typeof extraMeta.voices?.en === 'string' ? extraMeta.voices.en : '',
      ar: typeof extraMeta.voices?.ar === 'string' ? extraMeta.voices.ar : '',
    },
  };

  const validThemes = new Set(['light', 'sepia', 'dark']);
  const theme = validThemes.has(frontendPrefs.theme) ? frontendPrefs.theme : 'light';
  const contrastMode = frontendPrefs.contrastMode === 'high' ? 'high' : 'normal';
  const colorMode =
    frontendPrefs.colorVisionMode && frontendPrefs.colorVisionMode !== 'none'
      ? frontendPrefs.colorVisionMode
      : 'default';

  return {
    theme,
    contrastMode,
    colorMode,
    brightness: Math.round(clamp(frontendPrefs.brightness, 60, 120, 100)),
    fontSize: Math.round(clamp(frontendPrefs.fontSize, 14, 36, 18)),
    lineHeight: Number(clamp(frontendPrefs.lineHeight, 1.2, 2.6, 1.7).toFixed(1)),
    letterSpacing: FRONTEND_TO_BACKEND_LETTER_SPACING[frontendPrefs.letterSpacing] ?? 0,
    readingWidth: Math.round(clamp(frontendPrefs.readingWidth, 40, 110, 68)),
    uiScale: Math.round(meta.uiScale / 5) * 5,
    fontFamily: FRONTEND_TO_BACKEND_FONT[frontendPrefs.fontFamily] || 'default',
    largerButtons: Boolean(frontendPrefs.largeControls),
    simplified: Boolean(frontendPrefs.simplifiedUi),
    readingSpeed: meta.readingSpeed,
    language: extraMeta.language === 'ar' ? 'ar' : 'en',
    voices: meta.voices,
    focus: {
      bionic: Boolean(frontendPrefs.bionicReading),
      line: Boolean(frontendPrefs.focusLine),
      ruler: Boolean(frontendPrefs.readingRuler),
      paragraph: Boolean(frontendPrefs.paragraphFocus),
      dim: Boolean(frontendPrefs.dimSurroundings),
    },
  };
};

export const fromBackendPreferences = (backendPrefs = {}) => {
  const rawTheme = backendPrefs.theme;
  let theme = 'light';
  let contrastMode = backendPrefs.contrastMode === 'high' ? 'high' : 'normal';

  if (rawTheme === 'sepia' || rawTheme === 'dark' || rawTheme === 'light') {
    theme = rawTheme;
  } else if (rawTheme === 'contrast') {
    theme = 'light';
    if (!backendPrefs.contrastMode) contrastMode = 'high';
  } else if (rawTheme === 'xcontrast') {
    theme = 'dark';
    if (!backendPrefs.contrastMode) contrastMode = 'high';
  }

  const colorVisionMode =
    backendPrefs.colorMode && backendPrefs.colorMode !== 'default'
      ? backendPrefs.colorMode
      : 'none';

  const focus = backendPrefs.focus && typeof backendPrefs.focus === 'object' ? backendPrefs.focus : {};
  const voices = backendPrefs.voices && typeof backendPrefs.voices === 'object' ? backendPrefs.voices : {};

  return {
    frontendPrefs: {
      theme,
      contrastMode,
      fontFamily: BACKEND_TO_FRONTEND_FONT[backendPrefs.fontFamily] || 'manrope',
      fontSize: Math.round(clamp(backendPrefs.fontSize, 14, 28, 18)),
      lineHeight: Number(clamp(backendPrefs.lineHeight, 1.3, 2.2, 1.7).toFixed(1)),
      letterSpacing: nearestLetterSpacingKey(backendPrefs.letterSpacing),
      readingWidth: Math.round(clamp(backendPrefs.readingWidth, 48, 92, 68)),
      focusLine: Boolean(focus.line),
      readingRuler: Boolean(focus.ruler),
      paragraphFocus: Boolean(focus.paragraph),
      dimSurroundings: Boolean(focus.dim),
      bionicReading: Boolean(focus.bionic),
      colorVisionMode,
      brightness: Math.round(clamp(backendPrefs.brightness, 70, 120, 100)),
      largeControls: Boolean(backendPrefs.largerButtons),
      simplifiedUi: Boolean(backendPrefs.simplified),
    },
    language: backendPrefs.language === 'ar' ? 'ar' : 'en',
    backendMeta: {
      uiScale: clamp(backendPrefs.uiScale, 90, 150, 100),
      readingSpeed: ALLOWED_SPEEDS.includes(Number(backendPrefs.readingSpeed))
        ? Number(backendPrefs.readingSpeed)
        : 1,
      voices: {
        en: typeof voices.en === 'string' ? voices.en : '',
        ar: typeof voices.ar === 'string' ? voices.ar : '',
      },
    },
  };
};
