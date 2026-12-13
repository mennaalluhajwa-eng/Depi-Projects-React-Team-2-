# Clarity

React 19 + Vite + Bootstrap 5 + React Router. تطبيق قراءة مستندات بإمكانيات وصول (accessibility): تحكم في النص، أوضاع تركيز، قراءة صوتية، ومساعد AI (ديمو محلي).

## التشغيل

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # الإخراج في dist/
npm run preview
```

## الهيكل

- `src/pages` الصفحات (Landing, Auth, Dashboard, Reader, Focus, Audio, ...)
- `src/features` المزايا (reader, audio, ai-assistant, documents, accessibility)
- `src/contexts` الحالة العامة (Preferences, Auth, Documents)
- `src/services` الخدمات (api, i18n, aiDemo, documentService)
- `src/styles` ملفات الـ CSS (`bootstrap-theme.css` بيربط Bootstrap بألوان الثيمات)

## ملاحظة

الـ Auth (Register / Login / Me) والـ Preferences واستخراج روابط المواقع مربوطة عبر `src/services/api.js` عند ضبط `VITE_API_URL`، مع بقاء وضع الضيف (Guest) وحفظ التفضيلات محليًا في `localStorage`. أما المساعد الذكي (`AssistantPanel`) فيبقى مؤقتًا في الوضع المحلي (`src/services/aiDemo.js`) حتى مرحلة الدمج التالية، علمًا بأن نقطة نهاية الذكاء الاصطناعي في الباك إند مُنفذة بالفعل كـ `POST /api/ai`.

## Role 3: Document Upload & Reader

1. Use Node.js 20.19+ or 22.12+ (22 LTS recommended). From this folder, run `npm ci`, then `npm run dev`. Open `http://localhost:5173/app/upload`. Run `npm run build` to create `dist/`.
2. Pick or drop a PDF or UTF-8 TXT file (up to 20 MB), then choose **Open in reader**. PDFs are opened, rendered, and read using PDF.js and a bundled Vite worker. Page controls keep the original and extracted text in sync. On a phone, use **Original** and **Text** to switch views. Search and **Copy text** use the extracted text. The PDF file never leaves the browser. The original is available only in the current session, while extracted text can remain in the existing local library. Re-upload the original after a refresh. Scans without a text layer can still be viewed; OCR isn't included. Complex layouts and PDFs with missing font mappings may extract out of order or imperfectly.
3. **Paste text:** Enter a title and type or paste text in English, Arabic, or both. Select **Open in reader** to use it as a document. No backend is needed; it stays in this browser.
4. **Website import & API configuration:** In `.env.local` (see `.env.example`), set `VITE_API_URL=http://localhost:5000` (use the actual backend origin; an origin ending in `/api` is also accepted). Restart Vite. The frontend sends `POST /api/documents/extract-url` with `{ "url": "…" }` as a **public** endpoint that does **not** require authentication (no `Authorization` header). Never put a token in a `VITE_` variable. If serving the backend on a separate origin, configure CORS to allow the frontend's origin, including the `Authorization` header for protected endpoints.

5. **Auth, Preferences & AI status (Phase 1):** `POST /api/auth/register` and `POST /api/auth/login` are public, while `GET /api/me`, `GET /api/preferences`, and `PUT /api/preferences` are protected and require a Bearer JWT (`Authorization: Bearer <token>`). Guest users retain local preferences in `localStorage`. AI integration is intentionally deferred for Phase 1: `AssistantPanel` currently remains in local demo mode via `src/services/aiDemo.js` until the later integration stage, while the Backend AI endpoint has already been implemented separately as `POST /api/ai`.

For a quick demo, upload `examples/Field notes - English and Arabic.pdf`, select **Open in reader**, and go to page 2 to see both panes follow the same page number.
