const path = require("node:path");
const dotenv = require("dotenv");
const jwt = require("jsonwebtoken");

dotenv.config({ path: path.resolve(process.cwd(), ".env"), quiet: true });

const port = Number(process.env.PORT) || 5000;
const rawExpiresIn = process.env.JWT_EXPIRES_IN
  ? process.env.JWT_EXPIRES_IN.trim()
  : "7d";
const jwtExpiresIn = /^\d+$/.test(rawExpiresIn)
  ? Number(rawExpiresIn)
  : rawExpiresIn;

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port,
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
  mongodbUri: process.env.MONGODB_URI ? process.env.MONGODB_URI.trim() : "",
  jwtSecret: process.env.JWT_SECRET ? process.env.JWT_SECRET.trim() : "",
  jwtExpiresIn,
  geminiApiKey: process.env.GEMINI_API_KEY
    ? process.env.GEMINI_API_KEY.trim()
    : "",
  geminiModel: process.env.GEMINI_MODEL
    ? process.env.GEMINI_MODEL.trim()
    : "gemini-3.5-flash-lite",
  aiMaxInputChars: Number(process.env.AI_MAX_INPUT_CHARS) || 10000,
  aiMaxOutputTokens: Number(process.env.AI_MAX_OUTPUT_TOKENS) || 1024,
  aiTimeoutMs: Number(process.env.AI_TIMEOUT_MS) || 20000,
};

function validateAuthConfig() {
  if (!env.jwtSecret) {
    throw new Error(
      "JWT_SECRET is missing. Set a secure secret in your .env file (e.g. run: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\")."
    );
  }

  try {
    jwt.sign({ id: "config-check" }, env.jwtSecret, {
      expiresIn: env.jwtExpiresIn,
    });
  } catch {
    throw new Error(
      "JWT_EXPIRES_IN is invalid. Set a valid timespan in your .env file such as \"7d\", \"24h\", or a number of seconds."
    );
  }
}

module.exports = env;
module.exports.validateAuthConfig = validateAuthConfig;
