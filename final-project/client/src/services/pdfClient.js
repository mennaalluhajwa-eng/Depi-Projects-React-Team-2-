import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

const rebuildPageLines = (items) => {
  if (!Array.isArray(items) || items.length === 0) return '';

  const lines = [];
  let currentLine = '';
  let lastY = null;

  for (const item of items) {
    const str = item.str || '';
    const y = item.transform ? item.transform[5] : null;

    if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
      if (currentLine.trim()) {
        lines.push(currentLine.trim());
      }
      if (Math.abs(y - lastY) > 18) {
        lines.push('');
      }
      currentLine = str;
    } else {
      currentLine += (currentLine && str && !currentLine.endsWith(' ') && !str.startsWith(' ') ? ' ' : '') + str;
    }

    if (item.hasEOL) {
      if (currentLine.trim()) {
        lines.push(currentLine.trim());
      }
      currentLine = '';
      lastY = null;
    } else if (y !== null) {
      lastY = y;
    }
  }

  if (currentLine.trim()) {
    lines.push(currentLine.trim());
  }

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
};

export const extractPdfData = async (arrayBuffer, onProgress) => {
  const bytes = new Uint8Array(arrayBuffer.slice(0));
  const loadingTask = pdfjsLib.getDocument({ data: bytes });
  const pdf = await loadingTask.promise;

  const pageCount = pdf.numPages;
  const pages = [];

  for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const textContent = await page.getTextContent();
    const pageText = rebuildPageLines(textContent.items);
    pages.push({ pageNumber, text: pageText });
    if (onProgress) {
      onProgress(Math.round((pageNumber / pageCount) * 100));
    }
  }

  const fullText = pages
    .map((p) => p.text)
    .filter(Boolean)
    .join('\n\n');

  await pdf.destroy();
  return { pageCount, pages, fullText };
};

export const openPdfProxy = async (arrayBuffer) => {
  const bytes = new Uint8Array(arrayBuffer.slice(0));
  return pdfjsLib.getDocument({ data: bytes }).promise;
};

export const renderPdfPageToCanvas = async (pdfProxy, pageNumber, canvas, scale = 1.15) => {
  const page = await pdfProxy.getPage(pageNumber);
  const outputScale = window.devicePixelRatio || 1;
  const viewport = page.getViewport({ scale });

  canvas.width = Math.floor(viewport.width * outputScale);
  canvas.height = Math.floor(viewport.height * outputScale);
  canvas.style.width = `${Math.floor(viewport.width)}px`;
  canvas.style.height = `${Math.floor(viewport.height)}px`;

  const context = canvas.getContext('2d');
  context.setTransform(outputScale, 0, 0, outputScale, 0, 0);

  const renderTask = page.render({ canvasContext: context, viewport });
  await renderTask.promise;
  return { width: viewport.width, height: viewport.height };
};
