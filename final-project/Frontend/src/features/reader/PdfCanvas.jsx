import { useEffect, useRef, useState } from "react";
import { openPdf } from "../../services/pdf";

export default function PdfCanvas({ url, page, zoom, title }) {
  const frame = useRef(null);
  const canvas = useRef(null);
  const [pdf, setPdf] = useState(null);
  const [width, setWidth] = useState(0);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    if (frame.current) observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let active = true;
    const task = openPdf({ url });
    task.promise.then((result) => { if (active) setPdf(result); })
      .catch(() => { if (active) setError("The original PDF could not be opened here."); });
    return () => { active = false; task.destroy().catch(() => {}); };
  }, [url]);

  useEffect(() => {
    if (!width || !pdf) return;
    let active = true;
    let job;
    setError("");
    setReady(false);
    async function render() {
      const pdfPage = await pdf.getPage(page + 1);
      if (!active) return;
      const base = pdfPage.getViewport({ scale: 1 });
      const viewport = pdfPage.getViewport({ scale: (Math.min(width, 760) / base.width) * zoom / 100 });
      const target = canvas.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      target.width = Math.ceil(viewport.width * dpr);
      target.height = Math.ceil(viewport.height * dpr);
      target.style.width = `${viewport.width}px`;
      target.style.height = `${viewport.height}px`;
      job = pdfPage.render({ canvas: target, viewport, transform: [dpr, 0, 0, dpr, 0, 0] });
      await job.promise;
      if (active) setReady(true);
    }
    render().catch(() => { if (active) setError("This PDF page could not be displayed. Check the reading view for extracted text."); });
    return () => { active = false; job?.cancel(); };
  }, [pdf, page, zoom, width]);

  return (
    <div ref={frame} className="pdf-preview">
      {error ? <p className="empty" role="alert">{error}</p> : !ready && <p className="empty" role="status">Opening original PDF…</p>}
      <canvas ref={canvas} className="pdf-page" aria-label={`${title}, original page ${page + 1}. Text is available in the reading view.`} role="img" hidden={!ready || !!error}/>
    </div>
  );
}
