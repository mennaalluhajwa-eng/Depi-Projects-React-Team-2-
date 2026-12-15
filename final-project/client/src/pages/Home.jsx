import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Sparkles, BookOpen, SlidersHorizontal, ArrowRight, ArrowLeft, FileText, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDocument } from '../context/DocumentContext';
import { usePreferences } from '../context/PreferencesContext';
import { useLanguage } from '../context/LanguageContext';
import { AppShell } from '../components/layout/AppShell';
import { EmptyDeskIllustration } from '../components/illustrations/EditorialIllustrations';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();
  const { user, isGuest } = useAuth();
  const { documents, currentDocument, openDocument, openSampleDocument } = useDocument();
  const {
    theme,
    setTheme,
    contrastMode,
    setContrastMode,
    fontSize,
    setFontSize,
    focusLine,
    setFocusLine,
    readingRuler,
    setReadingRuler,
  } = usePreferences();
  const { language, isRTL, t } = useLanguage();

  const displayName = !isGuest && (user?.fullName || user?.name);
  const greeting = displayName
    ? t('home.greetingNamed', { name: displayName })
    : t('home.greetingGuest');

  const recentDocs = documents.slice(0, 4);
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const handleOpenDoc = (doc) => {
    openDocument(doc);
    navigate('/reading');
  };

  const handleTrySample = () => {
    openSampleDocument(language);
    navigate('/reading');
  };

  return (
    <AppShell title={greeting} subtitle={t('home.subtitle')}>
      {/* Asymmetric Editorial Action Band */}
      <section className="home-actions-band" aria-label="Primary studio actions">
        <div className="home-upload-feature editorial-card">
          <div className="feature-copy">
            <span className="editorial-pill">{t('nav.upload')}</span>
            <h2>{t('home.uploadCardTitle')}</h2>
            <p>{t('home.uploadCardDesc')}</p>
            <div className="feature-cta-row">
              <button type="button" className="btn btn-primary" onClick={() => navigate('/upload')}>
                <Upload size={18} aria-hidden="true" />
                <span>{t('home.uploadCardAction')}</span>
              </button>
              {currentDocument && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => navigate('/reading')}
                >
                  <BookOpen size={18} aria-hidden="true" />
                  <span>{t('home.continueReading')}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="home-ai-card editorial-card">
          <div className="ai-card-badge">
            <Sparkles size={18} aria-hidden="true" />
            <span>{t('reading.aiPanel')}</span>
          </div>
          <h3>{t('home.aiCardTitle')}</h3>
          <p>{t('home.aiCardDesc')}</p>
          <button
            type="button"
            className="btn btn-terracotta"
            onClick={() => {
              if (!currentDocument) openSampleDocument(language);
              navigate('/reading?panel=ai');
            }}
          >
            <span>{t('home.aiCardAction')}</span>
            <ArrowIcon size={17} aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Quick Reading Preferences Strip */}
      <section className="home-comfort-strip editorial-card" aria-label={t('home.prefsTitle')}>
        <div className="comfort-strip-header d-flex align-items-start justify-content-between flex-wrap gap-3">
          <div>
            <h2>{t('home.prefsTitle')}</h2>
            <p>{t('home.prefsSubtitle')}</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/settings')}>
            <SlidersHorizontal size={16} aria-hidden="true" />
            <span>{t('home.openFullSettings')}</span>
          </button>
        </div>

        <div className="comfort-strip-controls">
          <div className="comfort-group">
            {[
              { id: 'light', label: t('reading.controls.light') },
              { id: 'sepia', label: t('reading.controls.sepia') },
              { id: 'dark', label: t('reading.controls.dark') },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`choice-chip ${theme === opt.id && contrastMode !== 'high' ? 'active' : ''}`}
                onClick={() => {
                  setContrastMode('normal');
                  setTheme(opt.id);
                }}
              >
                {opt.label}
              </button>
            ))}
            <button
              type="button"
              className={`choice-chip ${contrastMode === 'high' ? 'active' : ''}`}
              onClick={() => setContrastMode(contrastMode === 'high' ? 'normal' : 'high')}
            >
              {t('reading.controls.highContrast')}
            </button>
          </div>

          <div className="comfort-group">
            <button
              type="button"
              className="choice-chip"
              onClick={() => setFontSize(Math.max(14, fontSize - 1))}
              aria-label="Decrease reading font size"
            >
              A-
            </button>
            <span className="comfort-size-readout">{fontSize}px</span>
            <button
              type="button"
              className="choice-chip"
              onClick={() => setFontSize(Math.min(28, fontSize + 1))}
              aria-label="Increase reading font size"
            >
              A+
            </button>
          </div>

          <div className="comfort-group">
            <button
              type="button"
              className={`choice-chip ${focusLine ? 'active' : ''}`}
              onClick={() => setFocusLine(!focusLine)}
              aria-pressed={focusLine}
            >
              {t('reading.controls.focusLine')}
            </button>
            <button
              type="button"
              className={`choice-chip ${readingRuler ? 'active' : ''}`}
              onClick={() => setReadingRuler(!readingRuler)}
              aria-pressed={readingRuler}
            >
              {t('reading.controls.readingRuler')}
            </button>
          </div>
        </div>
      </section>

      {/* Recent Documents */}
      <section className="home-recent-section" aria-label={t('home.recentTitle')}>
        <div className="section-row-head d-flex align-items-center justify-content-between">
          <h2>{t('home.recentTitle')}</h2>
          {documents.length > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/library')}>
              <span>{t('home.viewAllLibrary')}</span>
              <ArrowIcon size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        {recentDocs.length === 0 ? (
          <div className="home-empty-state editorial-card">
            <EmptyDeskIllustration className="home-empty-svg" />
            <div className="home-empty-copy">
              <h3>{t('home.emptyTitle')}</h3>
              <p>{t('home.emptyDesc')}</p>
              <div className="feature-cta-row">
                <button type="button" className="btn btn-primary" onClick={() => navigate('/upload')}>
                  <Upload size={17} aria-hidden="true" />
                  <span>{t('home.uploadCardAction')}</span>
                </button>
                <button type="button" className="btn btn-secondary" onClick={handleTrySample}>
                  <BookOpen size={17} aria-hidden="true" />
                  <span>{t('home.trySample')}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="recent-doc-list">
            {recentDocs.map((doc) => (
              <article key={doc.id} className="recent-doc-row editorial-card">
                <div className="recent-doc-info">
                  <div className="recent-doc-badges">
                    <span className="doc-type-tag">
  {doc.type === 'pdf'
    ? t('library.typePdf')
    : doc.type === 'txt'
      ? t('library.typeTxt')
      : doc.type === 'url'
        ? t('library.typeUrl')
        : doc.type === 'sample'
          ? t('library.typeSample')
          : doc.type.toUpperCase()}
</span>
                    <span className="doc-meta-chip">
                      <FileText size={13} aria-hidden="true" />
                      {doc.wordCount} {t('common.words')}
                    </span>
                    <span className="doc-meta-chip">
                      <Clock size={13} aria-hidden="true" />
                      {doc.readingMinutes} {t('common.minRead')}
                    </span>
                  </div>
                  <h3>{doc.name}</h3>
                  <p className="recent-doc-excerpt">{doc.content.slice(0, 150)}...</p>
                </div>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleOpenDoc(doc)}
                >
                  <BookOpen size={17} aria-hidden="true" />
                  <span>{t('library.openDoc')}</span>
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
};

export default Home;
