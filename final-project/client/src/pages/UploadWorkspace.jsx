import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileText,
  Globe,
  BookOpen,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useDocument } from '../context/DocumentContext';
import { useLanguage } from '../context/LanguageContext';
import { AppShell } from '../components/layout/AppShell';
import { EmptyDeskIllustration } from '../components/illustrations/EditorialIllustrations';
import { extractPdfData } from '../services/pdfClient';
import { publicApi, getApiErrorMessage, unwrapEnvelope } from '../services/api';
import './UploadWorkspace.css';

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export const UploadWorkspace = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { addDocument, openSampleDocument } = useDocument();
  const { t } = useLanguage();

  const [mode, setMode] = useState('file'); // 'file' | 'url'
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [urlInput, setUrlInput] = useState('');
  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('');
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const [preparedDoc, setPreparedDoc] = useState(null);
  const [busy, setBusy] = useState(false);

  const validateFile = (file) => {
    if (!file) return null;
    const lowerName = file.name.toLowerCase();
    const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
    const isTxt = file.type === 'text/plain' || lowerName.endsWith('.txt');

    if (!isPdf && !isTxt) {
      return { valid: false, message: t('upload.errors.unsupportedType') };
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return { valid: false, message: t('upload.errors.tooLarge') };
    }
    return { valid: true, kind: isPdf ? 'pdf' : 'txt' };
  };

  const processFile = async (file) => {
    setError('');
    setWarning('');
    setPreparedDoc(null);

    const check = validateFile(file);
    if (!check || !check.valid) {
      setSelectedFile(null);
      if (check?.message) setError(check.message);
      return;
    }

    setSelectedFile(file);
    setBusy(true);
    setProgress(10);

    try {
      if (check.kind === 'txt') {
        setStatusLabel(t('upload.extractingTxt'));
        const text = (await file.text()).trim();
        setProgress(85);
        if (!text) {
          setError(t('upload.errors.emptyFile'));
          setProgress(0);
          setBusy(false);
          return;
        }
        const doc = await addDocument({
          name: file.name.replace(/\.txt$/i, ''),
          type: 'txt',
          content: text,
          pageCount: 1,
        });
        setProgress(100);
        setPreparedDoc(doc);
      } else {
        setStatusLabel(t('upload.extractingPdf'));
        const arrayBuffer = await file.arrayBuffer();
        let extracted = { pageCount: 1, pages: [], fullText: '' };

        try {
          extracted = await extractPdfData(arrayBuffer, (pct) => {
            setProgress(Math.max(15, Math.min(95, pct)));
          });
        } catch {
          setWarning(t('upload.errors.pdfFailed'));
        }

        if (!extracted.fullText.trim()) {
          setWarning(t('upload.errors.pdfFailed'));
        }

        const doc = await addDocument(
          {
            name: file.name.replace(/\.pdf$/i, ''),
            type: 'pdf',
            content:
              extracted.fullText.trim() ||
              `[${file.name}] — No selectable text layer found on PDF pages. Switch to Original View to inspect rendered PDF pages.`,
            pages: extracted.pages,
            pageCount: extracted.pageCount || 1,
          },
          arrayBuffer
        );
        setProgress(100);
        setPreparedDoc(doc);
      }
    } catch (err) {
      setError(err?.message || t('upload.errors.pdfFailed'));
      setProgress(0);
    } finally {
      setBusy(false);
    }
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleUrlExtract = async (e) => {
    e.preventDefault();
    setError('');
    setWarning('');
    setPreparedDoc(null);

    const trimmed = urlInput.trim();
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        setError(t('upload.errors.invalidUrl'));
        return;
      }
    } catch {
      setError(t('upload.errors.invalidUrl'));
      return;
    }

    setBusy(true);
    setProgress(35);
    setStatusLabel(t('upload.extractingUrl'));

    try {
      const res = await publicApi.post('/documents/extract-url', { url: trimmed });
      setProgress(90);
      const { title, text } = unwrapEnvelope(res, t('upload.errors.urlOffline'));
      if (!text || !text.trim()) {
        setError(t('upload.errors.emptyFile'));
        setProgress(0);
        return;
      }
      const doc = await addDocument({
        name: title || trimmed,
        type: 'url',
        content: text,
        sourceUrl: trimmed,
        pageCount: 1,
      });
      setProgress(100);
      setPreparedDoc(doc);
    } catch (err) {
      setError(getApiErrorMessage(err, t('upload.errors.urlOffline')));
      setProgress(0);
    } finally {
      setBusy(false);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreparedDoc(null);
    setProgress(0);
    setError('');
    setWarning('');
  };

  const handleLoadSample = (lang) => {
    openSampleDocument(lang);
    navigate('/reading');
  };

  return (
    <AppShell title={t('upload.title')} subtitle={t('upload.subtitle')}>
      <div className="upload-grid">
        <div className="upload-main-card editorial-card">
          {/* Source Mode Tabs */}
          <div className="upload-mode-tabs" role="tablist" aria-label="Upload source">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'file'}
              className={`upload-tab ${mode === 'file' ? 'active' : ''}`}
              onClick={() => {
                setMode('file');
                setError('');
              }}
            >
              <FileText size={17} aria-hidden="true" />
              <span>{t('upload.tabFile')}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'url'}
              className={`upload-tab ${mode === 'url' ? 'active' : ''}`}
              onClick={() => {
                setMode('url');
                setError('');
              }}
            >
              <Globe size={17} aria-hidden="true" />
              <span>{t('upload.tabUrl')}</span>
            </button>
          </div>

          {mode === 'file' ? (
            <>
              <div
                className={`upload-dropzone ${dragActive ? 'drag-active' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.txt,application/pdf,text/plain"
                  className="sr-only"
                  id="clarity-file-input"
                  onChange={handleFileInputChange}
                />
                <div className="dropzone-icon-wrap" aria-hidden="true">
                  <UploadCloud size={32} />
                </div>
                <h2>{t('upload.dropTitle')}</h2>
                <p>{t('upload.dropSubtitle')}</p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={busy}
                >
                  {t('upload.chooseFile')}
                </button>
              </div>

              {selectedFile && (
                <div className="selected-file-bar">
                  <div>
                    <span className="selected-file-label">{t('upload.selectedFile')}: </span>
                    <strong>{selectedFile.name}</strong>{' '}
                    <span className="selected-file-size">
                      ({(selectedFile.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={handleClear}
                    disabled={busy}
                    aria-label={t('upload.clearFile')}
                  >
                    <X size={16} aria-hidden="true" />
                    <span>{t('upload.clearFile')}</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <form className="upload-url-form" onSubmit={handleUrlExtract}>
              <div className="form-group">
                <label htmlFor="upload-url-input" className="form-label">
                  {t('upload.urlLabel')}
                </label>
                <input
                  id="upload-url-input"
                  type="url"
                  className="form-input"
                  placeholder={t('upload.urlPlaceholder')}
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  disabled={busy}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={busy || !urlInput.trim()}>
                <Globe size={17} aria-hidden="true" />
                <span>{t('upload.extractUrl')}</span>
              </button>
            </form>
          )}

          {/* Progress */}
          {busy && (
            <div className="upload-progress-wrap" role="status" aria-live="polite">
              <div className="progress-meta">
                <span>{statusLabel || t('upload.processing')}</span>
                <span>{progress}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          {/* Error & Warning */}
          {error && (
            <div className="alert-banner alert-error upload-feedback" role="alert">
              <AlertCircle size={17} aria-hidden="true" style={{ verticalAlign: 'text-bottom', marginInlineEnd: '0.45rem' }} />
              <span>{error}</span>
            </div>
          )}

          {warning && (
            <div className="alert-banner alert-info upload-feedback" role="status">
              <span>{warning}</span>
            </div>
          )}

          {/* Ready State */}
          {preparedDoc && !busy && (
            <div className="upload-ready-box">
              <div className="ready-header">
                <CheckCircle2 size={20} aria-hidden="true" />
                <div>
                  <strong>{t('upload.readyTitle')}</strong>
                  <p>
                    {preparedDoc.name} — {preparedDoc.pageCount} {t('common.pages')} · {preparedDoc.wordCount}{' '}
                    {t('common.words')}
                  </p>
                </div>
              </div>
              <button type="button" className="btn btn-terracotta" onClick={() => navigate('/reading')}>
                <BookOpen size={18} aria-hidden="true" />
                <span>{t('upload.openInStudio')}</span>
              </button>
            </div>
          )}
        </div>

        {/* Side Editorial Empty/Sample Guide */}
        <aside className="upload-side-card editorial-card">
          <EmptyDeskIllustration className="upload-side-svg" />
          <h3>{t('upload.emptyHintTitle')}</h3>
          <p>{t('upload.emptyHintDesc')}</p>
          <div className="upload-sample-stack">
            <button type="button" className="btn btn-secondary btn-full-width" onClick={() => handleLoadSample('en')}>
              <BookOpen size={17} aria-hidden="true" />
              <span>{t('upload.loadSampleEn')}</span>
            </button>
            <button type="button" className="btn btn-outline btn-full-width" onClick={() => handleLoadSample('ar')}>
              <BookOpen size={17} aria-hidden="true" />
              <span>{t('upload.loadSampleAr')}</span>
            </button>
          </div>
        </aside>
      </div>
    </AppShell>
  );
};

export default UploadWorkspace;
