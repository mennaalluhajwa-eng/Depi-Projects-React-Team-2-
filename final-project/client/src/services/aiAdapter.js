export const MAX_AI_INPUT_CHARS = 10000;
export const MAX_AI_QUESTION_CHARS = 1000;

export const prepareAiRequest = ({
  operation,
  documentContent = '',
  selectedText = '',
  question = '',
  targetLanguage,
  responseLanguage = 'en',
}) => {
  const normalizedOp = operation === 'key-points' ? 'points' : operation;
  const trimmedDoc = (documentContent || '').trim();
  const trimmedSelection = (selectedText || '').trim();
  const trimmedQuestion = (question || '').trim();
  const safeResponseLang = responseLanguage === 'ar' ? 'ar' : 'en';

  if (normalizedOp === 'explain' || normalizedOp === 'simplify' || normalizedOp === 'translate') {
    if (!trimmedSelection) {
      return { ok: false, errorCode: 'SELECTION_REQUIRED' };
    }
    if (trimmedSelection.length > MAX_AI_INPUT_CHARS) {
      return { ok: false, errorCode: 'SELECTION_TOO_LONG', length: trimmedSelection.length };
    }
    const payload = {
      operation: normalizedOp,
      selectedText: trimmedSelection,
      responseLanguage: safeResponseLang,
    };
    if (normalizedOp === 'translate') {
      payload.targetLanguage = targetLanguage === 'en' ? 'en' : 'ar';
    }
    return { ok: true, payload };
  }

  if (normalizedOp === 'summarize') {
    if (!trimmedDoc) {
      return { ok: false, errorCode: 'DOCUMENT_REQUIRED' };
    }
    if (trimmedDoc.length > MAX_AI_INPUT_CHARS) {
      return { ok: false, errorCode: 'DOCUMENT_TOO_LONG', length: trimmedDoc.length };
    }
    return {
      ok: true,
      payload: {
        operation: 'summarize',
        text: trimmedDoc,
        responseLanguage: safeResponseLang,
      },
    };
  }

  if (normalizedOp === 'points') {
    if (trimmedSelection) {
      if (trimmedSelection.length > MAX_AI_INPUT_CHARS) {
        return { ok: false, errorCode: 'SELECTION_TOO_LONG', length: trimmedSelection.length };
      }
      return {
        ok: true,
        payload: {
          operation: 'points',
          selectedText: trimmedSelection,
          responseLanguage: safeResponseLang,
        },
      };
    }
    if (!trimmedDoc) {
      return { ok: false, errorCode: 'DOCUMENT_REQUIRED' };
    }
    if (trimmedDoc.length > MAX_AI_INPUT_CHARS) {
      return { ok: false, errorCode: 'DOCUMENT_TOO_LONG', length: trimmedDoc.length };
    }
    return {
      ok: true,
      payload: {
        operation: 'points',
        text: trimmedDoc,
        responseLanguage: safeResponseLang,
      },
    };
  }

  if (normalizedOp === 'ask') {
    if (!trimmedDoc) {
      return { ok: false, errorCode: 'DOCUMENT_REQUIRED' };
    }
    if (!trimmedQuestion) {
      return { ok: false, errorCode: 'QUESTION_REQUIRED' };
    }
    if (trimmedQuestion.length > MAX_AI_QUESTION_CHARS) {
      return { ok: false, errorCode: 'QUESTION_TOO_LONG', length: trimmedQuestion.length };
    }
    if (trimmedDoc.length + trimmedQuestion.length > MAX_AI_INPUT_CHARS) {
      return {
        ok: false,
        errorCode: 'ASK_COMBINED_TOO_LONG',
        length: trimmedDoc.length + trimmedQuestion.length,
      };
    }
    return {
      ok: true,
      payload: {
        operation: 'ask',
        text: trimmedDoc,
        question: trimmedQuestion,
        responseLanguage: safeResponseLang,
      },
    };
  }

  return { ok: false, errorCode: 'UNSUPPORTED_OPERATION' };
};
