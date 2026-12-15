const mongoose = require("mongoose");

const DEFAULT_PREFERENCES = {
  theme: "light",
  contrastMode: "normal",
  colorMode: "default",
  brightness: 100,
  fontSize: 19,
  lineHeight: 1.8,
  letterSpacing: 0,
  readingWidth: 68,
  uiScale: 100,
  fontFamily: "default",
  largerButtons: false,
  simplified: false,
  readingSpeed: 1,
  language: "en",
  voices: {
    en: "",
    ar: "",
  },
  focus: {
    bionic: false,
    line: false,
    ruler: false,
    paragraph: false,
    dim: false,
  },
};

const voicesSchema = new mongoose.Schema(
  {
    en: { type: String, default: DEFAULT_PREFERENCES.voices.en, trim: true },
    ar: { type: String, default: DEFAULT_PREFERENCES.voices.ar, trim: true },
  },
  { _id: false, minimize: false }
);

const focusSchema = new mongoose.Schema(
  {
    bionic: { type: Boolean, default: DEFAULT_PREFERENCES.focus.bionic },
    line: { type: Boolean, default: DEFAULT_PREFERENCES.focus.line },
    ruler: { type: Boolean, default: DEFAULT_PREFERENCES.focus.ruler },
    paragraph: { type: Boolean, default: DEFAULT_PREFERENCES.focus.paragraph },
    dim: { type: Boolean, default: DEFAULT_PREFERENCES.focus.dim },
  },
  { _id: false, minimize: false }
);

const preferencesSchema = new mongoose.Schema(
  {
    theme: {
      type: String,
      enum: ["light", "sepia", "dark", "contrast", "xcontrast"],
      default: DEFAULT_PREFERENCES.theme,
    },
    contrastMode: {
      type: String,
      enum: ["normal", "high"],
      default: DEFAULT_PREFERENCES.contrastMode,
    },
    colorMode: {
      type: String,
      enum: ["default", "protanopia", "deuteranopia", "tritanopia"],
      default: DEFAULT_PREFERENCES.colorMode,
    },
    brightness: {
      type: Number,
      min: 60,
      max: 120,
      default: DEFAULT_PREFERENCES.brightness,
    },
    fontSize: {
      type: Number,
      min: 14,
      max: 36,
      default: DEFAULT_PREFERENCES.fontSize,
    },
    lineHeight: {
      type: Number,
      min: 1.2,
      max: 2.6,
      default: DEFAULT_PREFERENCES.lineHeight,
    },
    letterSpacing: {
      type: Number,
      min: 0,
      max: 0.2,
      default: DEFAULT_PREFERENCES.letterSpacing,
    },
    readingWidth: {
      type: Number,
      min: 40,
      max: 110,
      default: DEFAULT_PREFERENCES.readingWidth,
    },
    uiScale: {
      type: Number,
      min: 90,
      max: 150,
      default: DEFAULT_PREFERENCES.uiScale,
    },
    fontFamily: {
      type: String,
      enum: ["default", "atkinson", "serif", "inter", "arabic"],
      default: DEFAULT_PREFERENCES.fontFamily,
    },
    largerButtons: {
      type: Boolean,
      default: DEFAULT_PREFERENCES.largerButtons,
    },
    simplified: {
      type: Boolean,
      default: DEFAULT_PREFERENCES.simplified,
    },
    readingSpeed: {
      type: Number,
      enum: [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2],
      default: DEFAULT_PREFERENCES.readingSpeed,
    },
    language: {
      type: String,
      enum: ["en", "ar"],
      default: DEFAULT_PREFERENCES.language,
    },
    voices: {
      type: voicesSchema,
      default: () => ({}),
    },
    focus: {
      type: focusSchema,
      default: () => ({}),
    },
  },
  { _id: false, minimize: false }
);

function sanitizeUser(_doc, ret) {
  ret.id = String(ret._id);
  delete ret._id;
  delete ret.__v;
  delete ret.passwordHash;
  return ret;
}

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [1, "Name cannot be empty"],
      maxlength: [120, "Name cannot exceed 120 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required"],
      select: false,
    },
    preferences: {
      type: preferencesSchema,
      default: () => ({}),
    },
  },
  {
    collection: "users",
    timestamps: true,
    toJSON: { transform: sanitizeUser },
    toObject: { transform: sanitizeUser },
  }
);

const User = mongoose.model("User", userSchema);

module.exports = {
  User,
  DEFAULT_PREFERENCES,
};
