import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { savePdfBinary, removePdfBinary } from '../services/localFilesDb';
import { SAMPLE_DOCUMENTS } from '../services/sampleDocuments';
import { countWords, estimateReadingMinutes, detectTextDirection } from '../services/textUtils';
import { useLanguage } from './LanguageContext';

const DocumentContext = createContext(null);

const DOCS_KEY = 'clarity_documents';
const ACTIVE_ID_KEY = 'clarity_active_doc_id';

const loadLocalDocuments = () => {
  try {
    const raw = localStorage.getItem(DOCS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const persistLocalDocuments = (docs) => {
  try {
    localStorage.setItem(DOCS_KEY, JSON.stringify(docs));
  } catch {
    try {
      const compact = docs.map((d, idx) =>
        idx < 2 ? d : { ...d, content: d.content?.slice(0, 20000) || '', pages: undefined }
      );
      localStorage.setItem(DOCS_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage error
    }
  }
};

export const DocumentContextProvider = ({ children }) => {
  const { language } = useLanguage();
  const [documents, setDocuments] = useState(loadLocalDocuments);
  const [currentDocument, setCurrentDocument] = useState(() => {
    const initialDocs = loadLocalDocuments();
    const activeId = localStorage.getItem(ACTIVE_ID_KEY);
    if (activeId) {
      const found = initialDocs.find((d) => d.id === activeId);
      if (found) return found;
      if (activeId === SAMPLE_DOCUMENTS.en.id) return SAMPLE_DOCUMENTS.en;
      if (activeId === SAMPLE_DOCUMENTS.ar.id) return SAMPLE_DOCUMENTS.ar;
    }
    return initialDocs[0] || null;
  });

  useEffect(() => {
    persistLocalDocuments(documents);
  }, [documents]);

  useEffect(() => {
    if (!currentDocument?.isSample) return;
    const targetSample = language === 'ar' ? SAMPLE_DOCUMENTS.ar : SAMPLE_DOCUMENTS.en;
    if (currentDocument.id !== targetSample.id) {
      setCurrentDocument({
        ...targetSample,
        wordCount: countWords(targetSample.content),
        readingMinutes: estimateReadingMinutes(targetSample.content),
      });
    }
  }, [language, currentDocument]);

  useEffect(() => {
    if (currentDocument?.id) {
      try {
        localStorage.setItem(ACTIVE_ID_KEY, currentDocument.id);
      } catch {
        // Ignore
      }
    } else {
      localStorage.removeItem(ACTIVE_ID_KEY);
    }
  }, [currentDocument]);

  const enrichDocument = useCallback((doc) => {
    const content = doc.content || '';
    return {
      id: doc.id || `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: doc.name || 'Untitled Document',
      type: doc.type || 'txt',
      content,
      pages: doc.pages || null,
      pageCount: doc.pageCount || (doc.pages ? doc.pages.length : 1),
      wordCount: doc.wordCount ?? countWords(content),
      readingMinutes: doc.readingMinutes ?? estimateReadingMinutes(content),
      language: doc.language || (detectTextDirection(content) === 'rtl' ? 'ar' : 'en'),
      hasBinary: Boolean(doc.hasBinary),
      sourceUrl: doc.sourceUrl || '',
      isSample: Boolean(doc.isSample),
      createdAt: doc.createdAt || new Date().toISOString(),
    };
  }, []);

  const addDocument = useCallback(
    async (docInput, pdfArrayBuffer = null) => {
      const enriched = enrichDocument({
        ...docInput,
        hasBinary: Boolean(pdfArrayBuffer),
      });

      if (pdfArrayBuffer) {
        await savePdfBinary(enriched.id, pdfArrayBuffer);
      }

      setDocuments((prev) => [enriched, ...prev.filter((d) => d.id !== enriched.id)]);
      setCurrentDocument(enriched);
      return enriched;
    },
    [enrichDocument]
  );

  const openDocument = useCallback(
    (docOrId) => {
      if (!docOrId) return null;
      if (typeof docOrId === 'string') {
        const found =
          documents.find((d) => d.id === docOrId) ||
          (docOrId === SAMPLE_DOCUMENTS.en.id ? SAMPLE_DOCUMENTS.en : null) ||
          (docOrId === SAMPLE_DOCUMENTS.ar.id ? SAMPLE_DOCUMENTS.ar : null);
        if (found) {
          setCurrentDocument(found);
          return found;
        }
        return null;
      }
      setCurrentDocument(docOrId);
      return docOrId;
    },
    [documents]
  );

  const openSampleDocument = useCallback(
    (lang = 'en') => {
      const sample = enrichDocument(lang === 'ar' ? SAMPLE_DOCUMENTS.ar : SAMPLE_DOCUMENTS.en);
      setCurrentDocument(sample);
      return sample;
    },
    [enrichDocument]
  );

  const deleteDocument = useCallback(
    async (id) => {
      await removePdfBinary(id);
      setDocuments((prev) => {
        const remaining = prev.filter((d) => d.id !== id);
        if (currentDocument?.id === id) {
          setCurrentDocument(remaining[0] || null);
        }
        return remaining;
      });
    },
    [currentDocument]
  );

  const localizeSample = useCallback(
    (doc) => {
      if (!doc) return doc;
      const isArchitectureSample =
        doc.isSample || /the architecture of calm reading/i.test(doc.name || '');
      if (!isArchitectureSample) return doc;

      const target = language === 'ar' ? SAMPLE_DOCUMENTS.ar : SAMPLE_DOCUMENTS.en;
      return {
        ...doc,
        name: target.name,
        content: target.content,
        language: target.language,
        wordCount: countWords(target.content),
        readingMinutes: estimateReadingMinutes(target.content),
      };
    },
    [language]
  );

  const localizedDocuments = useMemo(
    () => documents.map(localizeSample),
    [documents, localizeSample]
  );

  const localizedCurrentDocument = useMemo(
    () => localizeSample(currentDocument),
    [currentDocument, localizeSample]
  );

  return (
    <DocumentContext.Provider
      value={{
        documents: localizedDocuments,
        currentDocument: localizedCurrentDocument,
        setCurrentDocument,
        addDocument,
        openDocument,
        openSampleDocument,
        deleteDocument,
      }}
    >
      {children}
    </DocumentContext.Provider>
  );
};

export const useDocument = () => {
  const ctx = useContext(DocumentContext);
  if (!ctx) throw new Error('useDocument must be used within DocumentContextProvider');
  return ctx;
};
