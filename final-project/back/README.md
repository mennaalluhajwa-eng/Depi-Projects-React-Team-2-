# Clarity Studio Backend

Node.js + Express + MongoDB backend for Clarity Studio.

## Environment Variables

Copy `.env.example` to `.env` in `D:\Clarity\back` and configure values locally (never commit `.env`):

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `5000` | HTTP server port |
| `NODE_ENV` | No | `development` | Environment (`development` \| `production`) |
| `CORS_ORIGIN` | No | `http://localhost:5173` | Allowed frontend origin(s), comma-separated |
| `MONGODB_URI` | Yes | — | MongoDB connection string (targets `clarity_studio`) |
| `JWT_SECRET` | Yes | — | Secret for signing JWTs |
| `JWT_EXPIRES_IN` | No | `7d` | JWT expiration timespan (`7d`, `24h`, or seconds) |
| `GEMINI_API_KEY` | Yes (for AI) | — | Google AI Studio API key (Free Tier) |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Gemini model ID (Free Tier) |
| `AI_MAX_INPUT_CHARS` | No | `10000` | Maximum input characters per AI request |
| `AI_MAX_OUTPUT_TOKENS` | No | `1024` | Maximum output tokens per AI response |
| `AI_TIMEOUT_MS` | No | `20000` | Gemini request timeout in milliseconds |

### Configuring `GEMINI_API_KEY` Locally

1. Generate a Free Tier API key in Google AI Studio without enabling paid billing.
2. Add `GEMINI_API_KEY=<your-key>` and `GEMINI_MODEL=gemini-3.5-flash-lite` to `D:\Clarity\back\.env`.
3. Never expose the key to the Frontend, commit `.env`, or log it.

## AI Endpoint (`POST /api/ai`)

- **Access:** Public (works for both Guest and Registered users without a JWT).
- **Selected Model:** `gemini-3.5-flash-lite` (Free Tier only; automatic SDK retries are disabled so quota-exceeded responses are never retried; no paid tools or grounding enabled).
- **Input Limits:** `10,000` characters per request (`AI_MAX_INPUT_CHARS`), `1,000` characters max for `question`, and `100kb` JSON body limit. Oversized requests are rejected with HTTP `400` / `413` rather than silently truncated.
- **Rate Limit:** `15` requests per minute per IP (`429` when exceeded).
- **Privacy:** Document text, selected text, questions, prompts, and AI answers are never saved to MongoDB or logged.

### Supported Operations

| `operation` | Required Fields | Optional Fields | Purpose |
| --- | --- | --- | --- |
| `summarize` | `text` | `responseLanguage` (`en` \| `ar`) | Summarize complete document |
| `explain` | `selectedText` | `responseLanguage` (`en` \| `ar`) | Explain selected text in plain terms |
| `simplify` | `selectedText` | `responseLanguage` (`en` \| `ar`) | Rewrite selected text more simply |
| `points` (alias `key-points`) | `text` or `selectedText` | `responseLanguage` (`en` \| `ar`) | Extract key points |
| `translate` | `selectedText`, `targetLanguage` (`en` \| `ar`) | `responseLanguage` (`en` \| `ar`) | Translate selected text |
| `ask` | `text`, `question` | `responseLanguage` (`en` \| `ar`) | Answer question from full document |

### Example Request

```json
{
  "operation": "ask",
  "text": "Clarity Studio supports English and Arabic reading tools.",
  "question": "Which languages are supported?",
  "responseLanguage": "en"
}
```

### Example Success Response (`200 OK`)

```json
{
  "success": true,
  "data": {
    "operation": "ask",
    "responseLanguage": "en",
    "text": "According to the document, Clarity Studio supports English and Arabic.",
    "list": ["English", "Arabic"]
  }
}
```

### Error Handling & Free Tier Limitations

All errors return `{ "success": false, "message": "..." }`:
- `400`: Missing/invalid input, unsupported operation, or text exceeding `10,000` characters.
- `413`: Request JSON body exceeds `100kb`.
- `429`: Application rate limit or Gemini Free Tier quota/rate limit exceeded (never retried automatically).
- `502`: Empty or malformed model output.
- `503`: Missing/invalid `GEMINI_API_KEY`, unavailable model, or temporary provider outage.
- `504`: Provider request timed out (`AI_TIMEOUT_MS`).

Free Tier requests are subject to Google AI Studio's Free Tier rate/daily quota limits and Google's Free Tier data terms.
