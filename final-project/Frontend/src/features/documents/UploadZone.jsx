import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UploadCloud, FileText, CheckCircle2, AlertCircle, X, Globe, ArrowRight, ClipboardPaste } from "lucide-react";
import { useDocuments } from "../../contexts/DocumentsContext";
import { buildDocument, buildPastedDocument, importFromUrl, readFileWithProgress, validateFile } from "../../services/documentService";
import { formatBytes } from "../../services/text";
import { Card } from "../../components/Controls";

export default function UploadZone() {
  const { addDocument } = useDocuments();
  const nav = useNavigate();
  const input = useRef(null);
  const [over, setOver] = useState(false);
  const [items, setItems] = useState([]);
  const [url, setUrl] = useState("");
  const [urlState, setUrlState] = useState({ busy: false, error: "" });

  const [pasteErrors, setPasteErrors] = useState({});
  const pasteTitle = useRef(null);
  const pasteBody = useRef(null);

  const submitPaste = (e) => {
    e.preventDefault();
    const title = pasteTitle.current.value.trim();
    const body = pasteBody.current.value.trim();
    const errors = {};
    if (!title) errors.title = "Enter a title for your document.";
    if (!body) errors.body = "Type or paste the text you want to read.";
    setPasteErrors(errors);
    if (errors.title || errors.body) {
      (errors.title ? pasteTitle : pasteBody).current.focus();
      return;
    }
    const doc = buildPastedDocument(title, body);
    addDocument(doc);
    nav(`/app/reader/${doc.id}`);
  };

  const clearPasteError = (field) => setPasteErrors((errors) => errors[field] ? { ...errors, [field]: undefined } : errors);

  const patch = (id, p) => setItems((list) => list.map((i) => (i.id === id ? { ...i, ...p } : i)));

  const handleFiles = (files) => {
    [...files].forEach(async (file) => {
      const id = `${file.name}-${Date.now()}-${Math.random()}`;
      const error = validateFile(file);
      if (error) return setItems((l) => [{ id, name: file.name, size: file.size, progress: 0, status: "error", error }, ...l]);
      setItems((l) => [{ id, name: file.name, size: file.size, progress: 0, status: "loading" }, ...l]);
      try {
        const content = await readFileWithProgress(file, (p) => patch(id, { progress: Math.round(p * 70) }));
        patch(id, { progress: 70 });
        const doc = await buildDocument(file, content, (p) => patch(id, { progress: Math.round(70 + p * 29) }));
        addDocument(doc);
        patch(id, { status: "done", docId: doc.id, preview: (doc.pages.find((p) => p.paragraphs.length)?.paragraphs[0] || "").slice(0, 500), noPdfText: doc.noPdfText });
      } catch (e) {
        patch(id, { status: "error", error: e.message });
      }
    });
  };

  const submitUrl = async (e) => {
    e.preventDefault();
    if (!url.trim()) return setUrlState({ busy: false, error: "Enter a website address first." });
    setUrlState({ busy: true, error: "" });
    try {
      const doc = await importFromUrl(url.trim());
      addDocument(doc);
      nav(`/app/reader/${doc.id}`);
    } catch (err) {
      setUrlState({ busy: false, error: err.message });
    }
  };

  return (
    <div className="upload-sources">
      <div className="vstack gap-3">
        <div
          className={`dropzone ${over ? "is-over" : ""}`}
          onDragOver={(e) => (e.preventDefault(), setOver(true))}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => (e.preventDefault(), setOver(false), handleFiles(e.dataTransfer.files))}
        >
          <span className="dropzone__icon" aria-hidden="true">
            <UploadCloud size={32} />
          </span>
          <h2>Drag and drop your document</h2>
          <p>PDF or TXT, up to 20 MB each</p>
          <button type="button" className="btn btn-primary" onClick={() => input.current.click()}>
            Choose files
          </button>
          <input ref={input} type="file" accept=".pdf,.txt,application/pdf,text/plain" multiple hidden onChange={(e) => (handleFiles(e.target.files), (e.target.value = ""))} aria-label="Upload PDF or TXT files" />
        </div>

        {items.length > 0 && (
          <Card title="Uploads" icon={FileText}>
            <ul className="upload-list" aria-live="polite">
              {items.map((i) => (
                <li key={i.id} className={`upload-item upload-item--${i.status}`}>
                  <div className="upload-item__head">
                    <span className="upload-item__status" aria-hidden="true">
                      {i.status === "done" ? <CheckCircle2 size={20} /> : i.status === "error" ? <AlertCircle size={20} /> : <FileText size={20} />}
                    </span>
                    <div className="upload-item__name">
                      <strong dir="auto">{i.name}</strong>
                      <span className="text-body-secondary small">{formatBytes(i.size)}</span>
                    </div>
                    {i.status === "done" && (
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => nav(`/app/reader/${i.docId}`)}>
                        Open in reader <ArrowRight size={16} aria-hidden="true" />
                      </button>
                    )}
                    <button type="button" className="icon-btn" aria-label={`Remove ${i.name} from list`} onClick={() => setItems((l) => l.filter((x) => x.id !== i.id))}>
                      <X size={18} />
                    </button>
                  </div>
                  {i.status === "loading" && (
                    <div className="progress progress-lg" role="progressbar" aria-label={`Reading ${i.name}`} aria-valuenow={i.progress} aria-valuemin={0} aria-valuemax={100}>
                      <div className="progress-bar" style={{ width: `${i.progress}%` }} />
                    </div>
                  )}
                  {i.status === "error" && (
                    <p className="alert alert-danger" role="alert">
                      <AlertCircle size={18} aria-hidden="true" /> {i.error}
                    </p>
                  )}
                  {i.status === "done" && i.noPdfText && (
                    <p className="alert alert-warning" role="status">No extractable text found. This PDF may be a scan. You can still open the original in the reader.</p>
                  )}
                  {i.status === "done" && i.preview && (
                    <div className="preview">
                      <span className="preview__label">Text preview</span>
                      <p dir="auto">{i.preview}{i.preview.length === 500 ? "…" : ""}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Card title="Import from a website" subtitle="Paste the address of an article to read it here." icon={Globe}>
          <form onSubmit={submitUrl} noValidate className="url-form">
            <div className="field">
              <label className="form-label mb-0" htmlFor="url">Website URL</label>
              <input id="url" className={`form-control ${urlState.error ? "is-invalid" : ""}`} type="url" inputMode="url" placeholder="https://example.com/article" value={url} onChange={(e) => (setUrl(e.target.value), urlState.error && setUrlState((s) => ({ ...s, error: "" })))} aria-invalid={!!urlState.error} aria-describedby={urlState.error ? "url-err" : undefined} />
            </div>
            <button className="btn btn-primary" disabled={urlState.busy}>
              {urlState.busy ? "Fetching..." : "Import"}
            </button>
          </form>
          {urlState.error && (
            <p id="url-err" className="alert alert-danger" role="alert">
              <AlertCircle size={18} aria-hidden="true" /> {urlState.error}
            </p>
          )}
        </Card>
      </div>
      <Card title="Paste text" subtitle="Type or paste your own text. It stays in this browser." icon={ClipboardPaste}>
        <form onSubmit={submitPaste} noValidate className="paste-form">
          <div className="field">
            <label className="form-label mb-0" htmlFor="paste-title">Document title</label>
            <input ref={pasteTitle} id="paste-title" className="form-control" type="text" dir="auto" required maxLength={180} aria-invalid={!!pasteErrors.title} aria-describedby={pasteErrors.title ? "paste-title-error" : undefined} onChange={() => clearPasteError("title")} />
            {pasteErrors.title && <p className="field__error" id="paste-title-error" role="alert">{pasteErrors.title}</p>}
          </div>
          <div className="field">
            <label className="form-label mb-0" htmlFor="paste-body">Document text</label>
            <textarea ref={pasteBody} id="paste-body" className="form-control" rows={6} dir="auto" required aria-invalid={!!pasteErrors.body} aria-describedby={pasteErrors.body ? "paste-body-error" : undefined} onChange={() => clearPasteError("body")} />
            {pasteErrors.body && <p className="field__error" id="paste-body-error" role="alert">{pasteErrors.body}</p>}
          </div>
          <button type="submit" className="btn btn-primary mt-3">Open in reader <ArrowRight size={16} aria-hidden="true" /></button>
        </form>
      </Card>
    </div>
  );
}
