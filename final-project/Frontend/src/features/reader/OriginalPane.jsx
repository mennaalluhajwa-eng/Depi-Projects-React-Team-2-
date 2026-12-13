import { lazy, Suspense } from "react";
import { FileWarning } from "lucide-react";
import { isArabic } from "../../services/text";

const PdfCanvas = lazy(() => import("./PdfCanvas"));

// Render local PDFs here rather than relying on the browser’s PDF plugin.
export default function OriginalPane({ doc, page, zoom }) {
  if (doc.fileUrl) {
    return <Suspense fallback={<p className="empty" role="status">Opening original PDF…</p>}><PdfCanvas key={doc.fileUrl} url={doc.fileUrl} page={page} zoom={zoom} title={doc.title} /></Suspense>;
  }
  if (doc.needsReupload) {
    return (
      <div className="empty">
        <FileWarning size={28} aria-hidden="true" />
        <p>The original PDF is only kept for the current session. Upload it again to view it here.</p>
      </div>
    );
  }
  return (
    <div className="paper-wrap">
      <article className="paper" dir="auto" lang={doc.lang}>
        <p className="paper__meta">
          {doc.type.toUpperCase()} - Page {page + 1} of {doc.pages.length}
        </p>
        <h2>{doc.title}</h2>
        {doc.pages[page]?.paragraphs.map((p, i) => (
          <p key={i} dir="auto" lang={isArabic(p) ? "ar" : "en"}>{p}</p>
        ))}
        <span className="paper__num">{page + 1}</span>
      </article>
    </div>
  );
}
