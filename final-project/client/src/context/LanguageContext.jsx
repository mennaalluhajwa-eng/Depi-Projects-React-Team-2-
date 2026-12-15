import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { translate } from '../translations';

const LanguageContext = createContext(null);

export const LanguageContextProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    try {
      const stored = localStorage.getItem('clarity_language');
      return stored === 'ar' ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  });

  const direction = language === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    try {
      localStorage.setItem('clarity_language', language);
    } catch {
      // Ignore storage error
    }
    document.documentElement.lang = language;
    document.documentElement.dir = direction;
    document.body.classList.toggle('arabic', language === 'ar');
  }, [language, direction]);

  const setLanguage = useCallback((lang) => {
    setLanguageState(lang === 'ar' ? 'ar' : 'en');
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => (prev === 'en' ? 'ar' : 'en'));
  }, []);

  const t = useCallback((key, vars) => translate(language, key, vars), [language]);

  return (
    <LanguageContext.Provider
      value={{
        language,
        direction,
        isRTL: direction === 'rtl',
        setLanguage,
        toggleLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageContextProvider');
  return ctx;
};
