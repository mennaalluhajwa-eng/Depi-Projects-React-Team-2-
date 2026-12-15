import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCcw, FileText } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { loadPdfBinary } from '../../services/localFilesDb';
import { openPdfProxy, renderPdfPageToCanvas } from '../../services/pdfClient';
import { detectTextDirection, splitParagraphs } from '../../services/textUtils';

export const PdfViewerPane = ({ document: doc }) => {
  const { t, isRTL } = useLanguage();
  const canvasRef = useRef(null);
  const pdfProxyRef = useRef(null);

  const [hasBinary, setHasBinary] = useState(false);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [renderingPage, setRenderingPage] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [numPages, setNumPages] = useState(doc?.pageCount || 1);
  const [zoom, setZoom] = useState(1.1);
  const [pdfError, setPdfError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const cleanupProxy = async () => {
      if (pdfProxyRef.current) {
        try {
          await pdfProxyRef.current.destroy();
        } catch {
          // Ignore destroy cleanup error
        }
        pdfProxyRef.current = null;
      }
    };

    const loadDocumentBinary = async () => {
      setCurrentPage(1);
      setPdfError('');
      await cleanupProxy();

      if (!doc || doc.type !== 'pdf') {
        setHasBinary(false);
        setNumPages(doc?.pageCount || 1);
        return;
      }

      setLoadingPdf(true);
      try {
        const buffer = await loadPdfBinary(doc.id);
        if (cancelled) return;

        if (!buffer) {
          setHasBinary(false);
          setNumPages(doc.pageCount || 1);
          setLoadingPdf(false);
          return;
        }

        const proxy = await openPdfProxy(buffer);
        if (cancelled) {
          await proxy.destroy();
          return;
        }

        pdfProxyRef.current = proxy;
        setHasBinary(true);
        setNumPages(proxy.numPages);
      } catch {
        if (!cancelled) {
          setHasBinary(false);
          setPdfError(t('reading.pdfControls.noBinary'));
        }
      } finally {
        if (!cancelled) setLoadingPdf(false);
      }
    };

    loadDocumentBinary();

    return () => {
      cancelled = true;
      cleanupProxy();
    };
  }, [doc?.id, doc?.type, doc?.pageCount, t]);

  useEffect(() => {
    let cancelled = false;
    const renderPage = async () => {
      if (!hasBinary || !pdfProxyRef.current || !canvasRef.current) return;
      setRenderingPage(true);
      try {
        await renderPdfPageToCanvas(pdfProxyRef.current, currentPage, canvasRef.current, zoom);
      } catch {
        // Ignore cancelled/stale renders during rapid zoom/page change
      } finally {
        if (!cancelled) setRenderingPage(false);
      }
    };
    renderPage();
    return () => {
      cancelled = true;
    };
  }, [hasBinary, currentPage, zoom]);

  if (!doc) return null;

  const PrevIcon = isRTL ? ChevronRight : ChevronLeft;
  const NextIcon = isRTL ? ChevronLeft : ChevronRight;
  const docDir = detectTextDirection(doc.content);
  const pageParagraphs = doc.pages?.[currentPage - 1]?.text
    ? splitParagraphs(doc.pages[currentPage - 1].text)
    : splitParagraphs(doc.content);

  return (
    <div className="original-viewer">
      {doc.type === 'pdf' && hasBinary && (
        <div className="pdf-toolbar" role="toolbar" aria-label="PDF viewer controls">
          <div className="pdf-nav-group">
            <button
              type="button"
              className="studio-tool-btn"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              aria-label={t('reading.pdfControls.prevPage')}
            >
              <PrevIcon size={16} aria-hidden="true" />
            </button>

            <span className="pdf-page-indicator">
              {t('reading.pdfControls.pageOf', { current: currentPage, total: numPages })}
            </span>

            <button
              type="button"
              className="studio-tool-btn"
              onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
              disabled={currentPage >= numPages}
              aria-label={t('reading.pdfControls.nextPage')}
            >
              <NextIcon size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="pdf-zoom-group">
            <button
              type="button"
              className="studio-tool-btn"
              onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
              aria-label={t('reading.pdfControls.zoomOut')}
            >
              <ZoomOut size={16} aria-hidden="true" />
            </button>

            <span className="pdf-zoom-value">{Math.round(zoom * 100)}%</span>

            <button
              type="button"
              className="studio-tool-btn"
              onClick={() => setZoom((z) => Math.min(2.0, Number((z + 0.15).toFixed(2))))}
              aria-label={t('reading.pdfControls.zoomIn')}
            >
              <ZoomIn size={16} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="studio-tool-btn"
              onClick={() => setZoom(1.1)}
              aria-label={t('reading.pdfControls.fitWidth')}
              title={t('reading.pdfControls.fitWidth')}
            >
              <RotateCcw size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div className="original-scroll-area">
        {loadingPdf ? (
          <div className="viewer-status">{t('reading.pdfControls.rendering')}</div>
        ) : doc.type === 'pdf' && hasBinary ? (
          <div className="pdf-canvas-wrap">
            {renderingPage && (
              <div className="pdf-render-badge">{t('reading.pdfControls.rendering')}</div>
            )}
            <canvas ref={canvasRef} className="pdf-canvas" aria-label={`${doc.name} page ${currentPage}`} />
          </div>
        ) : (
          <div className="original-text-fallback" dir={docDir}>
            {doc.type === 'pdf' && (
              <p className="viewer-info-note">
                <FileText size={16} aria-hidden="true" />
                <span>{pdfError || t('reading.pdfControls.noBinary')}</span>
              </p>
            )}
            <h3 className="original-text-label">{t('reading.pdfControls.originalTextHeading')}</h3>
            {pageParagraphs.map((para, idx) => (
              <p key={idx} className="original-raw-paragraph">
                {para}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
