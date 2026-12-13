const { z } = require("zod");
const { DEFAULT_PREFERENCES } = require("../models/User");

const READING_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

const readingSpeedSchema = z.number().refine((v) => READING_SPEEDS.includes(v), {
  message: "readingSpeed must be one of 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2",
});

const voicesShape = {
  en: z.string().trim(),
  ar: z.string().trim(),
};

const focusShape = {
  bionic: z.boolean(),
  line: z.boolean(),
  ruler: z.boolean(),
  paragraph: z.boolean(),
  dim: z.boolean(),
};

const preferencesShape = {
  theme: z.enum(["light", "dark", "contrast", "xcontrast"]),
  colorMode: z.enum(["default", "protanopia", "deuteranopia", "tritanopia"]),
  brightness: z.number().min(60).max(120),
  fontSize: z.number().min(14).max(36),
  lineHeight: z.number().min(1.2).max(2.6),
  letterSpacing: z.number().min(0).max(0.2),
  uiScale: z.number().min(90).max(150),
  fontFamily: z.enum(["default", "atkinson", "serif"]),
  largerButtons: z.boolean(),
  simplified: z.boolean(),
  readingSpeed: readingSpeedSchema,
  language: z.enum(["en", "ar"]),
};

const preferencesCompleteSchema = z
  .object({
    ...preferencesShape,
    voices: z.object(voicesShape).strict(),
    focus: z.object(focusShape).strict(),
  })
  .strict();

const preferencesPartialSchema = z
  .object({
    theme: preferencesShape.theme.optional(),
    colorMode: preferencesShape.colorMode.optional(),
    brightness: preferencesShape.brightness.optional(),
    fontSize: preferencesShape.fontSize.optional(),
    lineHeight: preferencesShape.lineHeight.optional(),
    letterSpacing: preferencesShape.letterSpacing.optional(),
    uiScale: preferencesShape.uiScale.optional(),
    fontFamily: preferencesShape.fontFamily.optional(),
    largerButtons: preferencesShape.largerButtons.optional(),
    simplified: preferencesShape.simplified.optional(),
    readingSpeed: preferencesShape.readingSpeed.optional(),
    language: preferencesShape.language.optional(),
    voices: z
      .object({
        en: voicesShape.en.optional(),
        ar: voicesShape.ar.optional(),
      })
      .strict()
      .optional(),
    focus: z
      .object({
        bionic: focusShape.bionic.optional(),
        line: focusShape.line.optional(),
        ruler: focusShape.ruler.optional(),
        paragraph: focusShape.paragraph.optional(),
        dim: focusShape.dim.optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

function mergeWithDefaultPreferences(input) {
  if (!input) {
    return structuredClone(DEFAULT_PREFERENCES);
  }

  return {
    ...DEFAULT_PREFERENCES,
    ...input,
    voices: {
      ...DEFAULT_PREFERENCES.voices,
      ...(input.voices || {}),
    },
    focus: {
      ...DEFAULT_PREFERENCES.focus,
      ...(input.focus || {}),
    },
  };
}

module.exports = {
  preferencesCompleteSchema,
  preferencesPartialSchema,
  mergeWithDefaultPreferences,
};
