const { z } = require("zod");
const {
  preferencesPartialSchema,
  mergeWithDefaultPreferences,
} = require("./preferences.validator");

const registerSchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .trim()
    .min(1, "Name is required")
    .max(120, "Name cannot exceed 120 characters"),
  email: z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Enter a valid email address"),
  password: z
    .string({ error: "Password is required" })
    .min(8, "Password must be at least 8 characters"),
  preferences: preferencesPartialSchema.optional(),
});

const loginSchema = z.object({
  email: z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Enter a valid email address"),
  password: z
    .string({ error: "Password is required" })
    .min(1, "Password is required"),
});

module.exports = {
  registerSchema,
  loginSchema,
  preferencesPartialSchema,
  mergeWithDefaultPreferences,
};
