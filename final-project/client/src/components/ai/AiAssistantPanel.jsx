import React, { useEffect, useState, useRef } from 'react';
import { Sparkles, Send, AlertCircle, Trash2, X } from 'lucide-react';
import { publicApi, getApiErrorMessage, unwrapEnvelope } from '../../services/api';
import { prepareAiRequest } from '../../services/aiAdapter';
import { useLanguage } from '../../context/LanguageContext';

export const AiAssistantPanel = ({
  documentName = '',
  documentContent = '',
  selectedText = '',
  onClearSelection,
  pendingAction = null,
  onPendingActionHandled,
}) => {
  const { language, t } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [serviceUnavailable, setServiceUnavailable] = useState(false);
  const listEndRef = useRef(null);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const getValidationMessage = (errorCode) => {
    switch (errorCode) {
      case 'SELECTION_REQUIRED':
        return t('ai.errors.selectionRequired');
      case 'SELECTION_TOO_LONG':
        return t('ai.errors.selectionTooLong');
      case 'DOCUMENT_TOO_LONG':
        return t('ai.errors.documentTooLong');
      case 'QUESTION_TOO_LONG':
        return t('ai.errors.questionTooLong');
      case 'ASK_COMBINED_TOO_LONG':
        return t('ai.errors.askCombinedTooLong');
      default:
        return t('ai.noDocPrompt');
    }
  };

  const executeAiOperation = async ({ operation, userLabel, targetLanguage, questionText }) => {
    const prepared = prepareAiRequest({
      operation,
      documentContent,
      selectedText,
      question: questionText,
      targetLanguage,
      responseLanguage: language,
    });

    if (!prepared.ok) {
      setMessages((prev) => [
        ...prev,
        ...(userLabel ? [{ role: 'user', text: userLabel }] : []),
        { role: 'error', text: getValidationMessage(prepared.errorCode) },
      ]);
      return;
    }

    setMessages((prev) => [...prev, { role: 'user', text: userLabel }]);
    setLoading(true);

    try {
      const res = await publicApi.post('/ai', prepared.payload);
      const data = unwrapEnvelope(res, t('ai.unavailableDesc'));
      setServiceUnavailable(false);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data?.text || '',
          list: Array.isArray(data?.list) ? data.list : undefined,
        },
      ]);
    } catch (err) {
      const status = err?.response?.status;
      if (status === 503) {
        setServiceUnavailable(true);
      }

      const fallbackMsg =
        status === 429
          ? t('ai.errors.rateLimited')
          : status === 503
          ? t('ai.unavailableDesc')
          : t('ai.unavailableDesc');

      setMessages((prev) => [
        ...prev,
        {
          role: 'error',
          text: getApiErrorMessage(err, fallbackMsg),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!pendingAction) return;
    const snippet = selectedText
      ? `: "${selectedText.slice(0, 80)}${selectedText.length > 80 ? '...' : ''}"`
      : '';

    const labelMap = {
      explain: `${t('ai.actions.explain')}${snippet}`,
      simplify: `${t('ai.actions.simplify')}${snippet}`,
      translate: `${language === 'ar' ? t('ai.actions.translateEn') : t('ai.actions.translateAr')}${snippet}`,
    };

    executeAiOperation({
      operation: pendingAction,
      userLabel: labelMap[pendingAction] || pendingAction,
      targetLanguage: pendingAction === 'translate' ? (language === 'ar' ? 'en' : 'ar') : undefined,
    });
    if (onPendingActionHandled) onPendingActionHandled();
  }, [pendingAction]);

  const handleQuickAction = (actionType, customTargetLang) => {
    const labels = {
      summarize: t('ai.actions.summarize'),
      points: t('ai.actions.keyPoints'),
      simplify: t('ai.actions.simplify'),
      explain: t('ai.actions.explain'),
      translate: customTargetLang === 'en' ? t('ai.actions.translateEn') : t('ai.actions.translateAr'),
    };

    executeAiOperation({
      operation: actionType,
      userLabel: labels[actionType] || actionType,
      targetLanguage: customTargetLang,
    });
  };

  const handleAskSubmit = async (e) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || loading) return;
    setQuestion('');

    await executeAiOperation({
      operation: 'ask',
      userLabel: trimmed,
      questionText: trimmed,
    });
  };

  const hasContent = Boolean(documentContent.trim() || selectedText.trim());

  return (
    <section className="ai-drawer" aria-label={t('ai.title')}>
      <div className="ai-drawer-header">
        <div className="ai-header-title">
          <Sparkles size={18} aria-hidden="true" />
          <h3>{t('ai.title')}</h3>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setMessages([])}
            aria-label={t('ai.clearChat')}
            title={t('ai.clearChat')}
          >
            <Trash2 size={14} aria-hidden="true" />
          </button>
        )}
      </div>

      <p className="ai-drawer-subtitle">{t('ai.subtitle')}</p>

      {/* Shown only if backend returns 503 service unavailable */}
      {serviceUnavailable && (
        <div className="ai-unavailable-card" role="status">
          <AlertCircle size={18} aria-hidden="true" />
          <div>
            <strong>{t('ai.unavailableTitle')}</strong>
            <p>{t('ai.unavailableDesc')}</p>
          </div>
        </div>
      )}

      {/* Document & Selection Context */}
      {hasContent ? (
        <div className="ai-context-box">
          <div className="ai-context-doc">
            <span>{t('ai.contextDoc')}</span>
            <strong>{documentName || t('common.untitled')}</strong>
          </div>
          {selectedText ? (
            <div className="ai-selection-chip">
              <span>
                {t('ai.contextSelection')}: &ldquo;{selectedText.slice(0, 72)}
                {selectedText.length > 72 ? '...' : ''}&rdquo;
              </span>
              {onClearSelection && (
                <button
                  type="button"
                  className="ai-clear-sel-btn"
                  onClick={onClearSelection}
                  aria-label={t('reading.selectionActions.clear')}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ) : (
            <span className="ai-context-scope">{t('ai.contextFullDoc')}</span>
          )}
        </div>
      ) : (
        <div className="alert-banner alert-info">{t('ai.noDocPrompt')}</div>
      )}

      {/* Quick Actions */}
      <div className="ai-quick-actions">
        <button
          type="button"
          className="choice-chip"
          disabled={!hasContent || loading}
          onClick={() => handleQuickAction('summarize')}
        >
          {t('ai.actions.summarize')}
        </button>
        <button
          type="button"
          className="choice-chip"
          disabled={!hasContent || loading}
          onClick={() => handleQuickAction('points')}
        >
          {t('ai.actions.keyPoints')}
        </button>
        <button
          type="button"
          className="choice-chip"
          disabled={!hasContent || loading}
          onClick={() => handleQuickAction('explain')}
        >
          {t('ai.actions.explain')}
        </button>
        <button
          type="button"
          className="choice-chip"
          disabled={!hasContent || loading}
          onClick={() => handleQuickAction('simplify')}
        >
          {t('ai.actions.simplify')}
        </button>
        <button
          type="button"
          className="choice-chip"
          disabled={!hasContent || loading}
          onClick={() => handleQuickAction('translate', 'ar')}
        >
          {t('ai.actions.translateAr')}
        </button>
        <button
          type="button"
          className="choice-chip"
          disabled={!hasContent || loading}
          onClick={() => handleQuickAction('translate', 'en')}
        >
          {t('ai.actions.translateEn')}
        </button>
      </div>

      {/* Conversation History */}
      <div className="ai-thread" aria-live="polite">
        {messages.length === 0 ? (
          <div className="ai-msg ai-msg-system">
            <p>{t('ai.welcomeGuide')}</p>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div key={idx} className={`ai-msg ai-msg-${msg.role}`}>
              {msg.text.split('\n').map((line, lineIdx) =>
                line.trim() ? <p key={lineIdx}>{line}</p> : null
              )}
              {Array.isArray(msg.list) && msg.list.length > 0 && (
                <ul style={{ marginTop: '0.4rem', paddingInlineStart: '1.2rem' }}>
                  {msg.list.map((item, itemIdx) => (
                    <li key={itemIdx}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          ))
        )}

        {loading && (
          <div className="ai-msg ai-msg-system">
            <p>{t('ai.thinking')}</p>
          </div>
        )}
        <div ref={listEndRef} />
      </div>

      {/* Ask Question Form */}
      <form className="ai-ask-form" onSubmit={handleAskSubmit}>
        <label htmlFor="clarity-ai-question" className="sr-only">
          {t('ai.askPlaceholder')}
        </label>
        <textarea
          id="clarity-ai-question"
          className="form-input ai-textarea"
          rows="2"
          placeholder={t('ai.askPlaceholder')}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={!hasContent || loading}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleAskSubmit(e);
            }
          }}
        />
        <button
          type="submit"
          className="btn btn-primary btn-sm btn-full-width"
          disabled={!hasContent || !question.trim() || loading}
        >
          <Send size={15} aria-hidden="true" />
          <span>{t('ai.send')}</span>
        </button>
      </form>
    </section>
  );
};
