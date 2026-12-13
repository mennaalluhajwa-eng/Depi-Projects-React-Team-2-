const { GoogleGenAI, Type } = require("@google/genai");
const env = require("../config/env");

const AI_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    text: {
      type: Type.STRING,
      description: "Primary accessible response text for the user.",
    },
    list: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Optional list of concise bullet items when helpful.",
    },
  },
  required: ["text"],
};

function createProviderError(message, statusCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function classifyProviderError(err) {
  if (err?.statusCode && err.statusCode >= 400 && err.statusCode < 600 && !err.isSdkError) {
    return err;
  }

  const status = Number(err?.status || err?.statusCode || err?.code || 0);
  const rawMsg = String(err?.message || "");
  const errName = String(err?.name || "");

  if (
    errName === "AbortError" ||
    errName === "TimeoutError" ||
    err?.code === "ETIMEDOUT" ||
    err?.code === "ECONNABORTED" ||
    status === 408 ||
    status === 504 ||
    /DEADLINE_EXCEEDED|timed out|timeout/i.test(rawMsg)
  ) {
    return createProviderError("AI request timed out. Please try again.", 504);
  }

  if (
    status === 429 ||
    /RESOURCE_EXHAUSTED|quota|rate limit|too many requests/i.test(rawMsg)
  ) {
    return createProviderError(
      "AI free-tier quota or rate limit exceeded. Please try again later.",
      429
    );
  }

  if (
    status === 401 ||
    status === 403 ||
    /API_KEY_INVALID|API key not valid|PERMISSION_DENIED|UNAUTHENTICATED/i.test(
      rawMsg
    )
  ) {
    return createProviderError("AI service authentication failed", 503);
  }

  if (
    status === 404 ||
    /NOT_FOUND|model.*not found|is not found|not supported for generateContent/i.test(
      rawMsg
    )
  ) {
    return createProviderError(
      "Configured AI model is currently unavailable",
      503
    );
  }

  if (status >= 500 || /UNAVAILABLE|INTERNAL/i.test(rawMsg)) {
    return createProviderError(
      "AI service is temporarily unavailable. Please try again later.",
      503
    );
  }

  return createProviderError("AI service failed to process the request", 502);
}

function parseStructuredOutput(rawText) {
  if (typeof rawText !== "string" || !rawText.trim()) {
    throw createProviderError(
      "AI service returned an empty or invalid response",
      502
    );
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw createProviderError(
      "AI service returned an empty or invalid response",
      502
    );
  }

  if (!parsed || typeof parsed.text !== "string" || !parsed.text.trim()) {
    throw createProviderError(
      "AI service returned an empty or invalid response",
      502
    );
  }

  const result = {
    text: parsed.text.trim(),
  };

  if (Array.isArray(parsed.list)) {
    const cleanList = parsed.list
      .filter((item) => typeof item === "string" && item.trim())
      .map((item) => item.trim());
    if (cleanList.length > 0) {
      result.list = cleanList;
    }
  }

  return result;
}

/**
 * Generates structured AI output using the configured Free Tier Gemini model.
 * Automatic SDK retries are disabled so quota-exceeded responses are never retried.
 */
async function generateStructuredText(
  { systemInstruction, userPrompt },
  deps = {}
) {
  const apiKey = deps.apiKey ?? env.geminiApiKey;
  const model = deps.model ?? env.geminiModel;

  if (!apiKey) {
    throw createProviderError("AI service is not configured on the server", 503);
  }

  if (!model) {
    throw createProviderError("Configured AI model is currently unavailable", 503);
  }

  const client =
    deps.client ||
    new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: env.aiTimeoutMs,
        retryOptions: { attempts: 1 },
      },
    });

  let response;
  try {
    response = await client.models.generateContent({
      model,
      contents: userPrompt,
      config: {
        systemInstruction,
        maxOutputTokens: env.aiMaxOutputTokens,
        responseMimeType: "application/json",
        responseSchema: AI_RESPONSE_SCHEMA,
        httpOptions: {
          timeout: env.aiTimeoutMs,
          retryOptions: { attempts: 1 },
        },
      },
    });
  } catch (err) {
    throw classifyProviderError(err);
  }

  return parseStructuredOutput(response?.text);
}

module.exports = {
  generateStructuredText,
  classifyProviderError,
  parseStructuredOutput,
};
