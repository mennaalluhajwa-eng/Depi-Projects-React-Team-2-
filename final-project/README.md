# Clarity Studio

Clarity Studio is an accessible, whimsical editorial digital reading application designed to help readers upload, customize, organize, and understand PDFs, text documents, and articles in a calm bilingual (English LTR / Arabic RTL) workspace.

## Prerequisites

- **Node.js** v20+ (verified on v24.22.0)
- **npm** v10+
- **MongoDB** (local instance or MongoDB Atlas URI targeting `clarity_studio`) for registered user accounts & saved preferences
- **Google Gemini API key** (`GEMINI_API_KEY`) for Clarity AI Assistant

> **Guest Mode:** Client-side PDF rendering, PDF/TXT extraction, Reading Studio typography & focus tools, local document library (`localStorage` + IndexedDB), and EN/AR RTL layouts work without login.

## Environment Configuration

Create `.env` files from the provided `.env.example` templates (never commit real secrets):

1. `back/.env` (from `back/.env.example`):
   ```env
   PORT=5000
   NODE_ENV=development
   CORS_ORIGIN=http://localhost:5173
   MONGODB_URI=mongodb://127.0.0.1:27017/clarity_studio
   JWT_SECRET=replace_with_a_64_char_hex_secret
   JWT_EXPIRES_IN=7d
   GEMINI_API_KEY=replace_with_your_gemini_api_key
   GEMINI_MODEL=gemini-3.5-flash-lite
   AI_MAX_INPUT_CHARS=10000
   AI_MAX_OUTPUT_TOKENS=1024
   AI_TIMEOUT_MS=20000
   ```
2. `client/.env` (optional, from `client/.env.example` — Vite dev/preview proxy already forwards `/api` to `http://localhost:5000`):
   ```env
   VITE_API_URL=http://localhost:5000
   ```

## Installation & Run Commands

From the project root (`d:\clarity-studio`):

```bash
# Install dependencies (root, back, and client)
npm run install:all

# Run both canonical backend (port 5000) and Vite frontend (port 5173)
npm run dev
```

Or run individually:

```bash
# Canonical Backend API (back/)
cd back && npm run dev

# Frontend dev server (client/)
cd client && npm run dev

# Frontend production build
cd client && npm run build
```

## Architecture

- **Frontend (`client/`)**: React 18, Vite 6, React Router DOM 6, Context API, Axios, Formik, Yup, Lucide React, PDF.js (`pdfjs-dist`), IndexedDB + `localStorage` document persistence, and EN/AR RTL support.
- **Canonical Backend (`back/`)**: Express 5, Mongoose 9, Zod 4, JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, rate limiting, SSRF-protected URL extraction (`axios` + `cheerio`), and `@google/genai` (`POST /api/ai`).
