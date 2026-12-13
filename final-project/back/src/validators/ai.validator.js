const { z } = require("zod");
const env = require("../config/env");

const SUPPORTED_OPERATIONS = [
  "summarize",
  "explain",
  "simplify",
  "points",
  "key-points",
  "translate",
  "ask",
];

const languageEnum = z.enum(["en", "ar"], {
  error: "Language must be 'en' or 'ar'",
});

function createNonEmptyTextSchema(fieldLabel) {
  return z
    .string({ error: `${fieldLabel} is required` })
    .trim()
    .min(1, `${fieldLabel} cannot be empty`);
}

function createValidationError(message) {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
}

function checkMaxChars(value, maxChars, label = "Input text") {
  if (value.length > maxChars) {
    throw createValidationError(
      `${label} exceeds the maximum limit of ${maxChars} characters`
    );
  }
}

function validateAiRequest(rawBody) {
  const body = rawBody && typeof rawBody === "object" && !Array.isArray(rawBody)
    ? rawBody
    : {};

  const rawOp = typeof body.operation === "string" ? body.operation.trim() : "";
  if (!rawOp) {
    throw createValidationError("operation is required");
  }
  if (!SUPPORTED_OPERATIONS.includes(rawOp)) {
    throw createValidationError("Unsupported AI operation");
  }

  const operation = rawOp === "key-points" ? "points" : rawOp;
  const maxChars = env.aiMaxInputChars;

  let responseLanguage = "en";
  if (body.responseLanguage !== undefined) {
    const parsedLang = languageEnum.safeParse(body.responseLanguage);
    if (!parsedLang.success) {
      throw createValidationError("responseLanguage must be 'en' or 'ar'");
    }
    responseLanguage = parsedLang.data;
  }

  if (operation === "summarize") {
    const parsed = createNonEmptyTextSchema("text").safeParse(body.text);
    if (!parsed.success) {
      throw createValidationError(parsed.error.issues[0].message);
    }
    checkMaxChars(parsed.data, maxChars, "Document text");
    return { operation, text: parsed.data, responseLanguage };
  }

  if (operation === "explain" || operation === "simplify") {
    const parsed = createNonEmptyTextSchema("selectedText").safeParse(
      body.selectedText
    );
    if (!parsed.success) {
      throw createValidationError(parsed.error.issues[0].message);
    }
    checkMaxChars(parsed.data, maxChars, "Selected text");
    return { operation, selectedText: parsed.data, responseLanguage };
  }

  if (operation === "points") {
    const hasSelected = body.selectedText !== undefined;
    const rawTarget = hasSelected ? body.selectedText : body.text;
    const label = hasSelected ? "selectedText" : "text";
    const parsed = createNonEmptyTextSchema(label).safeParse(rawTarget);
    if (!parsed.success) {
      throw createValidationError(parsed.error.issues[0].message);
    }
    checkMaxChars(parsed.data, maxChars, "Input text");
    return {
      operation,
      text: parsed.data,
      isSelection: hasSelected,
      responseLanguage,
    };
  }

  if (operation === "translate") {
    const parsedText = createNonEmptyTextSchema("selectedText").safeParse(
      body.selectedText
    );
    if (!parsedText.success) {
      throw createValidationError(parsedText.error.issues[0].message);
    }
    checkMaxChars(parsedText.data, maxChars, "Selected text");

    const parsedTarget = languageEnum.safeParse(body.targetLanguage);
    if (!parsedTarget.success) {
      throw createValidationError("targetLanguage must be 'en' or 'ar'");
    }

    const effectiveLang =
      body.responseLanguage !== undefined
        ? responseLanguage
        : parsedTarget.data;

    return {
      operation,
      selectedText: parsedText.data,
      targetLanguage: parsedTarget.data,
      responseLanguage: effectiveLang,
    };
  }

  // operation === "ask"
  const parsedDoc = createNonEmptyTextSchema("text").safeParse(body.text);
  if (!parsedDoc.success) {
    throw createValidationError(parsedDoc.error.issues[0].message);
  }
  const parsedQuestion = createNonEmptyTextSchema("question").safeParse(
    body.question
  );
  if (!parsedQuestion.success) {
    throw createValidationError(parsedQuestion.error.issues[0].message);
  }

  checkMaxChars(parsedDoc.data, maxChars, "Document text");
  checkMaxChars(parsedQuestion.data, 1000, "Question");
  if (parsedDoc.data.length + parsedQuestion.data.length > maxChars) {
    throw createValidationError(
      `Combined document text and question exceed the maximum limit of ${maxChars} characters`
    );
  }

  return {
    operation,
    text: parsedDoc.data,
    question: parsedQuestion.data,
    responseLanguage,
  };
}

module.exports = {
  validateAiRequest,
  SUPPORTED_OPERATIONS,
};
