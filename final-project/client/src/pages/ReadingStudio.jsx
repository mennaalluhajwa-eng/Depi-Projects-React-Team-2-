import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Columns2,
  BookOpen,
  FileText,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Moon,
  Contrast,
  Languages,
  Upload,
  Library as LibraryIcon,
  X,
} from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { useDocument } from '../context/DocumentContext';
import { useLanguage } from '../context/LanguageContext';
import { PdfViewerPane } from '../components/reading/PdfViewerPane';
import { VisualCustomizationPanel } from '../components/visual-customization/VisualCustomizationPanel';
import { FocusToolsPanel } from '../components/focus-tools/FocusToolsPanel';
import { AiAssistantPanel } from '../components/ai/AiAssistantPanel';
import { EmptyDeskIllustration } from '../components/illustrations/EditorialIllustrations';
import {
  FONT_FAMILY_MAP,
  LETTER_SPACING_MAP,
  detectTextDirection,
  formatBionicToken,
  splitParagraphs,
  splitSentences,
} from '../services/textUtils';
import './ReadingStudio.css';

const renderFormattedText = (text, bionicEnabled) => {
  if (!bionicEnabled) return text;
  const tokens = text.split(/(\s+)/);
  return tokens.map((token, idx) => {
    if (/^\s+$/.test(token)) return token;
    const { leading = '', prefix, rest } = formatBionicToken(token);
    if (!prefix) return <React.Fragment key={idx}>{token}</React.Fragment>;
    return (
      <React.Fragment key={idx}>
        {leading}
        <strong className="bionic-prefix">{prefix}</strong>
        {rest}
      </React.Fragment>
    );
  });
};

export const ReadingStudio = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    theme,
    toggleTheme,
    contrastMode,
    setContrastMode,
    fontFamily,
    fontSize,
    lineHeight,
    letterSpacing,
    readingWidth,
    focusLine,
    readingRuler,
    paragraphFocus,
    dimSurroundings,
    bionicReading,
    brightness,
  } = usePreferences();

  const { currentDocument, openSampleDocument } = useDocument();
  const { language, isRTL, toggleLanguage, t } = useLanguage();

  const [viewMode, setViewMode] = useState('split'); // 'split' | 'adapted' | 'original'
  const [drawerTab, setDrawerTab] = useState(() =>
    searchParams.get('panel') === 'ai' ? 'ai' : 'comfort'
  ); // 'comfort' | 'ai' | null
  const [activeParagraph, setActiveParagraph] = useState(0);
  const [activeSentenceKey, setActiveSentenceKey] = useState('0-0');
  const [rulerY, setRulerY] = useState(140);
  const [selectedText, setSelectedText] = useState('');
  const [pendingAiAction, setPendingAiAction] = useState(null);

  const stageRef = useRef(null);

  useEffect(() => {
    if (searchParams.get('panel') === 'ai') {
      setDrawerTab('ai');
    }
  }, [searchParams]);

  useEffect(() => {
    setActiveParagraph(0);
    setActiveSentenceKey('0-0');
    setSelectedText('');
  }, [currentDocument?.id]);

  const docContent = currentDocument?.content || '';
  const paragraphs = useMemo(() => splitParagraphs(docContent), [docContent]);
  const docDir = useMemo(() => detectTextDirection(docContent), [docContent]);

  const resolvedFontFamily = useMemo(() => {
    if (docDir === 'rtl' && fontFamily === 'manrope') {
      return "var(--font-arabic)";
    }
    return FONT_FAMILY_MAP[fontFamily] || 'var(--font-main)';
  }, [docDir, fontFamily]);

  const handleStageMouseMove = (e) => {
    if (!readingRuler || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const y = e.clientY - rect.top + stageRef.current.scrollTop;
    setRulerY(Math.max(24, y));
  };

  const handleStageKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      if (paragraphFocus) {
        e.preventDefault();
        setActiveParagraph((prev) => Math.min(paragraphs.length - 1, prev + 1));
      } else if (readingRuler) {
        e.preventDefault();
        setRulerY((y) => y + 28);
      }
    } else if (e.key === 'ArrowUp') {
      if (paragraphFocus) {
        e.preventDefault();
        setActiveParagraph((prev) => Math.max(0, prev - 1));
      } else if (readingRuler) {
        e.preventDefault();
        setRulerY((y) => Math.max(24, y - 28));
      }
    }
  };

  const handleTextSelection = () => {
    const sel = window.getSelection?.()?.toString()?.trim();
    if (sel && sel.length >= 2) {
      setSelectedText(sel.slice(0, 2000));
    }
  };

  const triggerSelectionAiAction = (action) => {
    setDrawerTab('ai');
    setPendingAiAction(action);
  };

  const toggleDrawerTab = (tab) => {
    setDrawerTab((current) => (current === tab ? null : tab));
    if (searchParams.has('panel')) {
      setSearchParams({});
    }
  };

  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  return (
    <div
      className={`reading-studio ${dimSurroundings ? 'dim-surroundings' : ''}`}
      style={{ filter: `brightness(${brightness || 100}%)` }}
    >
      <a href="#adapted-reading-canvas" className="skip-link">
        {t('common.skipToContent')}
      </a>

      {/* Studio Top Bar */}
      <header className="studio-topbar">
        <div className="studio-topbar-start">
          <button
            type="button"
            className="studio-tool-btn studio-back-btn"
            onClick={() => navigate('/home')}
            aria-label={t('common.backHome')}
          >
            <BackIcon size={17} aria-hidden="true" />
            <span>{t('nav.home')}</span>
          </button>

          {currentDocument && (
            <div className="studio-doc-meta">
              <h1 className="studio-doc-title">{currentDocument.name}</h1>
              <span className="studio-doc-stats">
                {currentDocument.wordCount} {t('common.words')} · {currentDocument.readingMinutes} {t('common.minRead')}
              </span>
            </div>
          )}
        </div>

        {/* View Mode Switcher */}
        {currentDocument && (
          <div className="studio-view-switcher" role="group" aria-label="Reading layout view">
            <button
              type="button"
              className={`view-tab-btn ${viewMode === 'split' ? 'active' : ''}`}
              onClick={() => setViewMode('split')}
              aria-pressed={viewMode === 'split'}
            >
              <Columns2 size={15} aria-hidden="true" />
              <span>{t('reading.viewModes.split')}</span>
            </button>
            <button
              type="button"
              className={`view-tab-btn ${viewMode === 'adapted' ? 'active' : ''}`}
              onClick={() => setViewMode('adapted')}
              aria-pressed={viewMode === 'adapted'}
            >
              <BookOpen size={15} aria-hidden="true" />
              <span>{t('reading.viewModes.adapted')}</span>
            </button>
            <button
              type="button"
              className={`view-tab-btn ${viewMode === 'original' ? 'active' : ''}`}
              onClick={() => setViewMode('original')}
              aria-pressed={viewMode === 'original'}
            >
              <FileText size={15} aria-hidden="true" />
              <span>{t('reading.viewModes.original')}</span>
            </button>
          </div>
        )}

        {/* Quick Utilities & Drawers */}
        <div className="studio-topbar-end">
          <button
            type="button"
            className="studio-tool-btn"
            onClick={toggleTheme}
            aria-label="Toggle dark or light theme"
            title={theme === 'dark' ? t('reading.controls.light') : t('reading.controls.dark')}
          >
            {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
          </button>

          <button
            type="button"
            className={`studio-tool-btn ${contrastMode === 'high' ? 'active' : ''}`}
            onClick={() => setContrastMode(contrastMode === 'high' ? 'normal' : 'high')}
            aria-pressed={contrastMode === 'high'}
            aria-label={t('reading.controls.highContrast')}
            title={t('reading.controls.highContrast')}
          >
            <Contrast size={16} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="studio-tool-btn"
            onClick={toggleLanguage}
            aria-label={t('common.language')}
          >
            <Languages size={16} aria-hidden="true" />
            <span>{language === 'en' ? 'AR' : 'EN'}</span>
          </button>

          <button
            type="button"
            className={`studio-tool-btn ${drawerTab === 'comfort' ? 'active' : ''}`}
            onClick={() => toggleDrawerTab('comfort')}
            aria-pressed={drawerTab === 'comfort'}
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            <span>{t('reading.controlsPanel')}</span>
          </button>

          <button
            type="button"
            className={`studio-tool-btn studio-ai-trigger ${drawerTab === 'ai' ? 'active' : ''}`}
            onClick={() => toggleDrawerTab('ai')}
            aria-pressed={drawerTab === 'ai'}
          >
            <Sparkles size={16} aria-hidden="true" />
            <span>{t('reading.aiPanel')}</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      {!currentDocument ? (
        <main id="adapted-reading-canvas" className="studio-empty-state">
          <div className="studio-empty-card editorial-card">
            <EmptyDeskIllustration className="studio-empty-svg" />
            <h2>{t('reading.noDocTitle')}</h2>
            <p>{t('reading.noDocDesc')}</p>
            <div className="studio-empty-actions">
              <button type="button" className="btn btn-primary" onClick={() => navigate('/upload')}>
                <Upload size={17} aria-hidden="true" />
                <span>{t('reading.goUpload')}</span>
              </button>
              <button type="button" className="btn btn-outline" onClick={() => navigate('/library')}>
                <LibraryIcon size={17} aria-hidden="true" />
                <span>{t('reading.goLibrary')}</span>
              </button>
            </div>
            <div className="studio-sample-links">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => openSampleDocument('en')}>
                {t('reading.trySampleEn')}
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => openSampleDocument('ar')}>
                {t('reading.trySampleAr')}
              </button>
            </div>
          </div>
        </main>
      ) : (
        <div className={`studio-workspace view-${viewMode} ${drawerTab ? 'has-drawer' : 'no-drawer'}`}>
          {/* Original Document Panel */}
          {(viewMode === 'split' || viewMode === 'original') && (
            <aside className="studio-pane studio-original-pane" aria-label={t('reading.originalPanel')}>
              <div className="pane-header">
                <h2>{t('reading.originalPanel')}</h2>
                <span className="pane-badge">{currentDocument.type.toUpperCase()}</span>
              </div>
              <PdfViewerPane document={currentDocument} />
            </aside>
          )}

          {/* Adapted Reading Canvas */}
          {(viewMode === 'split' || viewMode === 'adapted') && (
            <main
              id="adapted-reading-canvas"
              className="studio-pane studio-adapted-pane"
              aria-label={t('reading.adaptedPanel')}
            >
              <div className="pane-header">
                <h2>{t('reading.adaptedPanel')}</h2>
                {selectedText && (
                  <div className="selection-action-bar" role="region" aria-label="Selected text actions">
                    <span className="selection-label">{t('reading.selectionActions.selectedLabel')}</span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => triggerSelectionAiAction('explain')}
                    >
                      {t('reading.selectionActions.explain')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => triggerSelectionAiAction('simplify')}
                    >
                      {t('reading.selectionActions.simplify')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => triggerSelectionAiAction('translate')}
                    >
                      {t('reading.selectionActions.translate')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setSelectedText('')}
                      aria-label={t('reading.selectionActions.clear')}
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>

              <div
                ref={stageRef}
                className="adapted-paper-stage"
                tabIndex={0}
                onMouseMove={handleStageMouseMove}
                onKeyDown={handleStageKeyDown}
                onMouseUp={handleTextSelection}
                onKeyUp={handleTextSelection}
              >
                {readingRuler && (
                  <div
                    className="reading-ruler-bar"
                    style={{ top: `${rulerY - 22}px` }}
                    aria-hidden="true"
                  />
                )}

                <article
                  className={`adapted-paper ${paragraphFocus ? 'paragraph-focus-active' : ''}`}
                  dir={docDir}
                  style={{
                    maxWidth: `${readingWidth}ch`,
                    fontFamily: resolvedFontFamily,
                    fontSize: `${fontSize}px`,
                    lineHeight,
                    letterSpacing: docDir === 'rtl' ? '0em' : LETTER_SPACING_MAP[letterSpacing] || '0em',
                  }}
                >
                  {paragraphs.map((paragraph, pIdx) => {
                    const isFocusedParagraph = activeParagraph === pIdx;
                    const sentences = focusLine ? splitSentences(paragraph) : null;

                    return (
                      <p
                        key={pIdx}
                        className={`adapted-paragraph ${
                          paragraphFocus && isFocusedParagraph ? 'is-focused' : ''
                        } ${paragraphFocus && !isFocusedParagraph ? 'is-muted' : ''}`}
                        onClick={() => setActiveParagraph(pIdx)}
                      >
                        {focusLine && sentences
                          ? sentences.map((sentence, sIdx) => {
                              const key = `${pIdx}-${sIdx}`;
                              const isActiveSentence = activeSentenceKey === key;
                              return (
                                <span
                                  key={key}
                                  className={`adapted-sentence ${isActiveSentence ? 'is-focus-line' : ''}`}
                                  onMouseEnter={() => setActiveSentenceKey(key)}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveParagraph(pIdx);
                                    setActiveSentenceKey(key);
                                  }}
                                >
                                  {renderFormattedText(sentence, bionicReading)}{' '}
                                </span>
                              );
                            })
                          : renderFormattedText(paragraph, bionicReading)}
                      </p>
                    );
                  })}
                </article>
              </div>
            </main>
          )}

          {/* Side Studio Drawer: Comfort Controls or Clarity AI */}
          {drawerTab && (
            <aside className="studio-drawer" aria-label={drawerTab === 'ai' ? t('ai.title') : t('reading.controlsPanel')}>
              <div className="drawer-tabs">
                <button
                  type="button"
                  className={`drawer-tab-btn ${drawerTab === 'comfort' ? 'active' : ''}`}
                  onClick={() => setDrawerTab('comfort')}
                >
                  <SlidersHorizontal size={15} aria-hidden="true" />
                  <span>{t('reading.controlsPanel')}</span>
                </button>
                <button
                  type="button"
                  className={`drawer-tab-btn ${drawerTab === 'ai' ? 'active' : ''}`}
                  onClick={() => setDrawerTab('ai')}
                >
                  <Sparkles size={15} aria-hidden="true" />
                  <span>{t('reading.aiPanel')}</span>
                </button>
                <button
                  type="button"
                  className="drawer-close-btn"
                  onClick={() => setDrawerTab(null)}
                  aria-label={t('common.close')}
                >
                  <X size={16} />
                </button>
              </div>

              <div className="drawer-body">
                {drawerTab === 'comfort' ? (
                  <>
                    <VisualCustomizationPanel />
                    <hr className="drawer-divider" />
                    <FocusToolsPanel
                      documentText={docContent}
                      paragraphs={paragraphs}
                      activeParagraph={activeParagraph}
                      onSelectParagraph={(idx) => {
                        setActiveParagraph(idx);
                        if (readingRuler && stageRef.current) {
                          const el = stageRef.current.querySelectorAll('.adapted-paragraph')[idx];
                          if (el) {
                            setRulerY(el.offsetTop + 22);
                            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }
                        }
                      }}
                    />
                  </>
                ) : (
                  <AiAssistantPanel
                    documentName={currentDocument.name}
                    documentContent={docContent}
                    selectedText={selectedText}
                    onClearSelection={() => setSelectedText('')}
                    pendingAction={pendingAiAction}
                    onPendingActionHandled={() => setPendingAiAction(null)}
                  />
                )}
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
};

export default ReadingStudio;
