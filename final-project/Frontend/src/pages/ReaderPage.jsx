import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Search, Copy, Check, SlidersHorizontal, Sparkles, X, ChevronUp, ChevronDown, FileText, AlignLeft, Headphones } from "lucide-react";
import { useDocuments } from "../contexts/DocumentsContext";
import { usePrefs } from "../contexts/PreferencesContext";
import useSpeech from "../hooks/useSpeech";
import OriginalPane from "../features/reader/OriginalPane";
import ReaderText from "../features/reader/ReaderText";
import FocusToggles from "../features/reader/FocusToggles";
import TextControls from "../features/accessibility/TextControls";
import TtsPlayer from "../features/audio/TtsPlayer";
import AssistantPanel from "../features/ai-assistant/AssistantPanel";
import { findMatches } from "../services/text";

const EMPTY_PARAGRAPHS = [];

export default function ReaderPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { docs, log } = useDocuments();
  const { prefs } = usePrefs();
  const doc = docs.find((d) => d.id === id) || docs[0];

  const [page, setPage] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [query, setQuery] = useState("");
  const [matchIdx, setMatchIdx] = useState(0);
  const [view, setView] = useState(params.get("assistant") ? "assistant" : "text");
  const [assistant, setAssistant] = useState(!!params.get("assistant") || window.innerWidth > 1400);
  const [panel, setPanel] = useState(null); // "display" | "listen" | null
  const [copied, setCopied] = useState(false);
  const [ttsLang, setTtsLang] = useState(doc.lang);
  const selectionRef = useRef("");
  const gridRef = useRef(null);
  const aiButton = useRef(null);
  const tabs = useRef({});
  const canZoom = doc.type === "pdf" && !!doc.fileUrl;

  useEffect(() => {
    setPage(0);
    setQuery("");
    setZoom(100);
    setTtsLang(doc.lang);
    log(`Opened "${doc.title}"`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc.id]);

  const paragraphs = useMemo(() => doc.pages[page]?.paragraphs ?? EMPTY_PARAGRAPHS, [doc, page]);
  const translations = doc.pages[page]?.translations;
  const speech = useSpeech({ paragraphs, lang: ttsLang, rate: prefs.readingSpeed, voiceURI: prefs.voices[ttsLang] });

  const allMatches = useMemo(() => doc.pages.flatMap((pg, pi) => pg.paragraphs.flatMap((p, i) => findMatches(p, query).map((m) => ({ ...m, page: pi, para: i })))), [doc, query]);
  const safeIdx = allMatches.length ? matchIdx % allMatches.length : 0;
  const matchMap = useMemo(() => {
    const map = {};
    allMatches.forEach((m, k) => {
      if (m.page !== page) return;
      (map[m.para] ||= []).push({ start: m.start, end: m.end, active: k === safeIdx });
    });
    return map;
  }, [allMatches, page, safeIdx]);

  const stepMatch = (d) => {
    if (!allMatches.length) return;
    const n = (safeIdx + d + allMatches.length) % allMatches.length;
    setMatchIdx(n);
    setPage(allMatches[n].page);
  };
  useEffect(() => {
    gridRef.current?.querySelector(".hit--active")?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [safeIdx, page, query]);

  const getSelection = useCallback(() => {
    const s = window.getSelection();
    const text = s?.toString().trim() || "";
    const inside = s?.anchorNode && (s.anchorNode.parentElement?.closest(".reader-text") || s.anchorNode.parentElement?.closest(".paper"));
    if (text && inside) selectionRef.current = text;
    else if (!text) selectionRef.current = "";
    return selectionRef.current;
  }, []);

  const copy = async () => {
    const text = paragraphs.join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const total = doc.pages.length;
  const go = (p) => setPage(Math.min(Math.max(p, 0), total - 1));
  const togglePanel = (name) => setPanel((p) => (p === name ? null : name));
  const selectView = (next) => {
    setPanel(null);
    setView(next);
    setAssistant(next === "assistant");
  };
  const closeAssistant = () => {
    selectView("text");
    const target = aiButton.current?.getClientRects().length ? aiButton.current : tabs.current.text;
    target?.focus();
  };
  const onTabKey = (event, key) => {
    const order = ["original", "text", "assistant"];
    const next = event.key === "Home" ? order[0] : event.key === "End" ? order.at(-1) :
      event.key === "ArrowLeft" || event.key === "ArrowRight"
        ? order[(order.indexOf(key) + (event.key === "ArrowRight" ? 1 : -1) * (prefs.language === "ar" ? -1 : 1) + order.length) % order.length]
        : null;
    if (!next) return;
    event.preventDefault();
    selectView(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="reader">
      <div className="reader__head">
        <div className="reader__title">
          <h1 dir="auto">{doc.title}</h1>
          <label className="visually-hidden" htmlFor="doc-select">
            Choose document
          </label>
          <select id="doc-select" className="form-select form-select-sm" value={doc.id} onChange={(e) => navigate(`/app/reader/${e.target.value}`)}>
            {docs.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>
        </div>

        <div className="toolbar" role="toolbar" aria-label="Document controls">
          <div className="toolbar__group">
            <button type="button" className="icon-btn" onClick={() => go(page - 1)} disabled={page === 0} aria-label="Previous page">
              <ChevronLeft size={20} className="flip-rtl" />
            </button>
            <span className="toolbar__page" aria-live="polite">
              Page {page + 1} / {total}
            </span>
            <button type="button" className="icon-btn" onClick={() => go(page + 1)} disabled={page === total - 1} aria-label="Next page">
              <ChevronRight size={20} className="flip-rtl" />
            </button>
          </div>
          <div className="toolbar__group toolbar__zoom-group" hidden={!canZoom} role="group" aria-label="Original PDF zoom">
            <button type="button" className="icon-btn" onClick={() => setZoom((z) => Math.max(50, z - 10))} disabled={zoom <= 50} aria-label="Zoom out original PDF">
              <ZoomOut size={20} />
            </button>
            <span className="toolbar__zoom" aria-live="polite">
              {zoom}%
            </span>
            <button type="button" className="icon-btn" onClick={() => setZoom((z) => Math.min(200, z + 10))} disabled={zoom >= 200} aria-label="Zoom in original PDF">
              <ZoomIn size={20} />
            </button>
          </div>
          <form className="search" role="search" onSubmit={(e) => (e.preventDefault(), stepMatch(1))}>
            <Search size={16} aria-hidden="true" />
            <label htmlFor="doc-search" className="visually-hidden">
              Search in document
            </label>
            <input id="doc-search" type="search" placeholder="Search document" value={query} onChange={(e) => (setQuery(e.target.value), setMatchIdx(0))} dir="auto" />
            {query && (
              <>
                <span className="search__count" aria-live="polite">
                  {allMatches.length ? `${safeIdx + 1}/${allMatches.length}` : "0 results"}
                </span>
                <button type="button" className="icon-btn icon-btn--sm" onClick={() => stepMatch(-1)} aria-label="Previous match" disabled={!allMatches.length}>
                  <ChevronUp size={16} />
                </button>
                <button type="button" className="icon-btn icon-btn--sm" onClick={() => stepMatch(1)} aria-label="Next match" disabled={!allMatches.length}>
                  <ChevronDown size={16} />
                </button>
                <button type="button" className="icon-btn icon-btn--sm" onClick={() => setQuery("")} aria-label="Clear search">
                  <X size={16} />
                </button>
              </>
            )}
          </form>
          <div className="toolbar__group toolbar__group--end">
            <button type="button" className="btn btn-outline-secondary btn-sm" aria-label={copied ? "Copied" : "Copy text"} disabled={!paragraphs.length} onClick={copy}>
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              <span>{copied ? "Copied" : "Copy text"}</span>
            </button>
            <button type="button" className={`btn btn-sm ${panel === "display" ? "btn-tonal" : "btn-outline-secondary"}`} aria-label="Display" aria-expanded={panel === "display"} onClick={() => togglePanel("display")}>
              <SlidersHorizontal size={16} aria-hidden="true" /> <span>Display</span>
            </button>
            <button type="button" className={`btn btn-sm ${panel === "listen" || speech.status !== "idle" ? "btn-tonal" : "btn-outline-secondary"}`} aria-label="Listen" aria-expanded={panel === "listen"} onClick={() => togglePanel("listen")}>
              <Headphones size={16} aria-hidden="true" /> <span>Listen</span>
            </button>
            <button type="button" className={`btn btn-sm ${assistant ? "btn-primary" : "btn-outline-secondary"} reader__ai-btn`} ref={aiButton} aria-expanded={assistant} aria-controls="reader-assistant" onClick={() => selectView(assistant ? "text" : "assistant")}>
              <Sparkles size={16} aria-hidden="true" /> <span>Clarity AI</span>
            </button>
          </div>
        </div>

        {panel === "display" && (
          <div className="reader-popover">
            <div className="reader-popover__col">
              <h2>Text</h2>
              <TextControls />
            </div>
            <div className="reader-popover__col">
              <h2>Focus tools</h2>
              <FocusToggles />
            </div>
          </div>
        )}
        {panel === "listen" && (
          <div className="reader-popover reader-popover--one">
            <TtsPlayer speech={speech} lang={ttsLang} onLang={setTtsLang} total={paragraphs.length} />
          </div>
        )}

        <div className="tabs" role="tablist" aria-label="Reader view">
          {[
            ["original", "Original", FileText],
            ["text", "Text", AlignLeft],
            ["assistant", "Clarity AI", Sparkles],
          ].map(([k, label, Icon]) => (
            <button key={k} ref={(node) => { tabs.current[k] = node; }} role="tab" type="button" data-tab={k} aria-controls={`reader-${k}`} aria-selected={view === k} tabIndex={view === k ? 0 : -1} className={view === k ? "is-on" : ""} onClick={() => selectView(k)} onKeyDown={(e) => onTabKey(e, k)}>
              <Icon size={16} aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="reader-grid" ref={gridRef} data-view={view} data-assistant={assistant}>
        <section id="reader-original" className="pane" data-pane="original" aria-label="Original document">
          <header className="pane__head">
            <FileText size={16} aria-hidden="true" /> Original
          </header>
          <div className="pane__body" tabIndex={doc.type === "pdf" ? 0 : undefined}>
            <OriginalPane doc={doc} page={page} zoom={zoom} />
          </div>
        </section>
        <section id="reader-text" className="pane" data-pane="text" aria-label="Customizable text">
          <header className="pane__head">
            <AlignLeft size={16} aria-hidden="true" /> Reading view
          </header>
          <div className="pane__body pane__body--flush">
            {doc.type === "pdf" && !paragraphs.length ? (
              <p className="empty" role="status">{doc.noPdfText ? "This PDF has no extractable text. It may be a scan; OCR is not included. You can still read the original." : "No extractable text was found on this page. Check the original view."}</p>
            ) : (
              <ReaderText paragraphs={paragraphs} modes={prefs.focus} matches={matchMap} speech={speech} label={`Text of page ${page + 1}`} />
            )}
          </div>
        </section>
        <section id="reader-assistant" className="pane" data-pane="assistant" aria-label="Clarity AI assistant">
          <header className="pane__head">
            <Sparkles size={16} aria-hidden="true" /> Clarity AI
            <button type="button" className="icon-btn icon-btn--sm pane__close" onClick={closeAssistant} aria-label="Close assistant">
              <X size={16} />
            </button>
          </header>
          <div className="pane__body pane__body--flush">
            <AssistantPanel key={doc.id} active={assistant} paragraphs={paragraphs} translations={translations} getSelection={getSelection} />
          </div>
        </section>
      </div>
    </div>
  );
}
