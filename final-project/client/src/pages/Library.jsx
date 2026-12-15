import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, BookOpen, Trash2, Upload, FileText, Clock, Calendar } from 'lucide-react';
import { useDocument } from '../context/DocumentContext';
import { useLanguage } from '../context/LanguageContext';
import { AppShell } from '../components/layout/AppShell';
import { EmptyDeskIllustration } from '../components/illustrations/EditorialIllustrations';
import './Library.css';

const Library = () => {
  const navigate = useNavigate();
  const { documents, openDocument, deleteDocument } = useDocument();
  const { language, t } = useLanguage();

  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [pendingDelete, setPendingDelete] = useState(null);

  const filteredDocuments = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const list = documents.filter((doc) => {
      if (!normalized) return true;
      return (
        doc.name.toLowerCase().includes(normalized) ||
        (doc.content || '').toLowerCase().includes(normalized)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }
      if (sortBy === 'title') {
        return a.name.localeCompare(b.name, language);
      }
      if (sortBy === 'words') {
        return (b.wordCount || 0) - (a.wordCount || 0);
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [documents, query, sortBy, language]);

  const handleOpen = (doc) => {
    openDocument(doc);
    navigate('/reading');
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    await deleteDocument(pendingDelete.id);
    setPendingDelete(null);
  };

  const formatDate = (iso) => {
    try {
      return new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date(iso));
    } catch {
      return '';
    }
  };

  return (
    <AppShell title={t('library.title')} subtitle={t('library.subtitle')}>
      {/* Toolbar */}
      <div className="library-toolbar editorial-card d-flex align-items-center justify-content-between flex-wrap gap-3">
        <div className="library-search-box">
          <Search size={18} className="search-icon" aria-hidden="true" />
          <label htmlFor="library-search" className="sr-only">
            {t('library.searchPlaceholder')}
          </label>
          <input
            id="library-search"
            type="search"
            className="form-input library-search-input"
            placeholder={t('library.searchPlaceholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="library-toolbar-end">
          <div className="library-sort-wrap">
            <label htmlFor="library-sort" className="sort-label">
              {t('library.sortLabel')}
            </label>
            <select
              id="library-sort"
              className="form-input library-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">{t('library.sortNewest')}</option>
              <option value="oldest">{t('library.sortOldest')}</option>
              <option value="title">{t('library.sortTitle')}</option>
              <option value="words">{t('library.sortWords')}</option>
            </select>
          </div>

          <button type="button" className="btn btn-primary" onClick={() => navigate('/upload')}>
            <Upload size={17} aria-hidden="true" />
            <span>{t('library.uploadNew')}</span>
          </button>
        </div>
      </div>

      {/* Empty States or Document List */}
      {documents.length === 0 ? (
        <div className="library-empty editorial-card">
          <EmptyDeskIllustration className="library-empty-svg" />
          <h2>{t('library.emptyTitle')}</h2>
          <p>{t('library.emptyDesc')}</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/upload')}>
            <Upload size={17} aria-hidden="true" />
            <span>{t('library.uploadNew')}</span>
          </button>
        </div>
      ) : filteredDocuments.length === 0 ? (
        <div className="library-empty editorial-card">
          <h2>{t('library.noMatchesTitle')}</h2>
          <p>{t('library.noMatchesDesc')}</p>
          <button type="button" className="btn btn-outline" onClick={() => setQuery('')}>
            {t('library.clearSearch')}
          </button>
        </div>
      ) : (
        <div className="library-list">
          {filteredDocuments.map((doc) => (
            <article key={doc.id} className="library-item editorial-card">
              <div className="library-item-main">
                <div className="library-item-meta">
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
                    {doc.pageCount || 1} {t('common.pages')} · {doc.wordCount || 0} {t('common.words')}
                  </span>
                  <span className="doc-meta-chip">
                    <Clock size={13} aria-hidden="true" />
                    {doc.readingMinutes || 1} {t('common.minRead')}
                  </span>
                  {doc.createdAt && (
                    <span className="doc-meta-chip">
                      <Calendar size={13} aria-hidden="true" />
                      {formatDate(doc.createdAt)}
                    </span>
                  )}
                </div>

                <h2>{doc.name}</h2>
                <p className="library-item-excerpt">{(doc.content || '').slice(0, 190)}...</p>
              </div>

              <div className="library-item-actions">
                <button type="button" className="btn btn-primary" onClick={() => handleOpen(doc)}>
                  <BookOpen size={17} aria-hidden="true" />
                  <span>{t('library.openDoc')}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => setPendingDelete(doc)}
                  aria-label={`${t('library.deleteDoc')} ${doc.name}`}
                >
                  <Trash2 size={17} aria-hidden="true" />
                  <span>{t('library.deleteDoc')}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {pendingDelete && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setPendingDelete(null);
          }}
        >
          <div className="modal-card editorial-card">
            <h2 id="delete-modal-title">{t('library.confirmTitle')}</h2>
            <p>{t('library.confirmDesc', { name: pendingDelete.name })}</p>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setPendingDelete(null)}>
                {t('common.cancel')}
              </button>
              <button type="button" className="btn btn-danger" onClick={confirmDelete} autoFocus>
                <Trash2 size={16} aria-hidden="true" />
                <span>{t('common.delete')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default Library;
