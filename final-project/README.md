# Clarity Studio

**Your Content. Your Way. Accessible to Everyone.**

Clarity Studio is a bilingual (**English LTR / Arabic RTL**) adaptive digital reading platform designed to make reading more comfortable, focused, and accessible for users with different visual, cognitive, and reading needs.

Instead of forcing every reader to adapt to a rigid, bright white page, Clarity Studio lets each user shape the reading environment around their comfort—combining typography & contrast customization, focus tools, read-aloud support, PDF viewing, and an integrated AI reading companion.

## Live Demo
- **Frontend (Web App):** https://clarity-studio-nine.vercel.app
- **Backend API Health Check:** https://clarity-studio-api.vercel.app/api/health

> **Guest Mode:** Reading Studio customization, themes, color vision modes, focus tools, Arabic-safe Bionic Reading, browser Text-to-Speech, client-side PDF/TXT rendering (`PDF.js` + `IndexedDB`), and EN/AR RTL switching work immediately without creating an account.

## Target Users
- Readers with **low vision** or sensitivity to glare
- Users with **Color Vision Deficiency** (Protanopia, Deuteranopia, Tritanopia)
- Readers experiencing **dyslexia** or **attention/focus challenges**
- **Older adults** who benefit from larger controls and a simplified UI
- **Audio learners** who prefer listening alongside the text
- **Bilingual Arabic & English** readers

## Key Features
- **Reading Comfort & Visual Customization:** Font size, line height, letter spacing, line width, brightness slider, and surface themes (**Warm Ivory**, **Soft Sand / Sepia**, **Calm Night / Dark**, **High Contrast**).
- **Color Vision Deficiency Modes:** Dedicated **Protanopia**, **Deuteranopia**, and **Tritanopia** palettes without relying on color alone to convey state.
- **Focus & Pacing Tools:** **Bionic Reading** (Arabic-safe—preserves cursive Arabic ligatures), **Focus Line**, **Reading Ruler**, **Paragraph Focus**, and **Dim Surroundings**.
- **Accessibility Controls:** **Large Controls** mode, **Simplified UI**, keyboard navigation support, and responsive layouts across devices.
- **Bilingual EN / AR Support:** Full interface translation and automatic **LTR / RTL** switching with **Noto Sans Arabic**, **Manrope**, and **Inter**.
- **Read Aloud (TTS):** Browser **Web Speech API** playback with play/pause/resume/stop, speed control, paragraph navigation, and active-paragraph sync *(available voices depend on the user's browser/device)*.
- **Document Upload & Viewing:** Drag-and-drop **PDF / TXT** upload, client-side text extraction via **PDF.js (`pdfjs-dist`)**, split-screen original vs. adapted view, page navigation, zoom, and local storage via **IndexedDB** *(document contents stay local in the browser; MongoDB stores user accounts and preferences)*.
- **Clarity AI Companion (via Backend + Gemini API):** Summarize, Explain, Simplify, Key Points, Translate (EN ↔ AR), and Ask About Document.
- **Accounts & Sync:** Register/login with JWT authentication and MongoDB Atlas preference sync, plus offline-friendly Guest Mode.

## Visual Identity & Contrast
Built with centralized CSS custom properties (`client/src/styles/tokens.css`) and designed with **WCAG contrast principles** in mind:
- Warm, low-glare reading surfaces (`#F6F4ED` Warm Ivory, `#FDFCF8` Reading Paper, `#EFE6D3` Soft Sand, `#181B18` Calm Night).
- High-contrast text pairings (e.g., `#243B35` on `#F6F4ED`, `#4C635D` on `#F6F4ED`, `#EDF1EC` on `#181B18`, and `#FFFFFF` on `#477C73`).
- Adjusted the warm action accent from `#C9785D` to `#A45137` for stronger text contrast against white.

## Architecture & Tech Stack
- **Frontend (`client/`):** React 18, Vite 6, React Router DOM 6, Context API (`AuthContext`, `DocumentContext`, `LanguageContext`, `PreferencesContext`), CSS Design Tokens, Axios, Formik, Yup, Lucide React, `pdfjs-dist`, IndexedDB, Web Speech API.
- **Backend (`back/`):** Node.js, Express 5, MongoDB Atlas & Mongoose 9, JWT (`jsonwebtoken`), `bcryptjs`, Zod 4, Helmet, CORS, rate limiting, SSRF-protected URL extraction (`axios` + `cheerio`), `@google/genai` (Gemini API).

## Environment Configuration
Create `.env` files from the provided `.env.example` templates using your own values (never commit real secrets):

**`back/.env`**
```env
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
MONGODB_URI=your_mongodb_atlas_uri
JWT_SECRET=replace_with_a_64_char_hex_secret
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
AI_MAX_INPUT_CHARS=10000
AI_MAX_OUTPUT_TOKENS=1024
AI_TIMEOUT_MS=20000


VITE_API_URL=http://localhost:5000/api


# Install dependencies (root, back, and client)
npm run install:all

# Run both backend (port 5000) and Vite frontend (port 5173)
npm run dev


# Backend API
cd back && npm run dev

# Frontend dev server
cd client && npm run dev

# Frontend production build
cd client && npm run build
