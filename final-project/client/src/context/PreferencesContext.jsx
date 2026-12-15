import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, getApiErrorMessage, unwrapEnvelope } from '../services/api';
import {
  DEFAULT_BACKEND_META,
  fromBackendPreferences,
  toBackendPreferences,
} from '../services/preferencesAdapter';
import { useLanguage } from './LanguageContext';

export const DEFAULT_PREFERENCES = {
  theme: 'light', // 'light' | 'sepia' | 'dark'
  contrastMode: 'normal', // 'normal' | 'high'
  fontFamily: 'manrope', // 'manrope' | 'inter' | 'serif' | 'arabic' | 'legible'
  fontSize: 18,
  lineHeight: 1.7,
  letterSpacing: 'normal', // 'normal' | 'relaxed' | 'wide' | 'extra'
  readingWidth: 68, // ch
  focusLine: false,
  readingRuler: false,
  paragraphFocus: false,
  dimSurroundings: false,
  bionicReading: false,
  colorVisionMode: 'none', // 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia'
  brightness: 100, // 70 - 120 (%)
  largeControls: false,
  simplifiedUi: false,
};

const PreferencesContext = createContext(null);

const META_STORAGE_KEY = 'clarity_preferences_meta';

const loadStoredPreferences = () => {
  try {
    const raw = localStorage.getItem('clarity_preferences');
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      fontSize: Number(parsed.fontSize) || DEFAULT_PREFERENCES.fontSize,
      lineHeight: Number(parsed.lineHeight) || DEFAULT_PREFERENCES.lineHeight,
      readingWidth: Number(parsed.readingWidth) || DEFAULT_PREFERENCES.readingWidth,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
};

const loadStoredMeta = () => {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    return raw ? { ...DEFAULT_BACKEND_META, ...JSON.parse(raw) } : DEFAULT_BACKEND_META;
  } catch {
    return DEFAULT_BACKEND_META;
  }
};

export const PreferencesContextProvider = ({ children }) => {
  const { language, setLanguage } = useLanguage();
  const [prefs, setPrefs] = useState(loadStoredPreferences);
  const [backendMeta, setBackendMeta] = useState(loadStoredMeta);

  useEffect(() => {
    try {
      localStorage.setItem('clarity_preferences', JSON.stringify(prefs));
    } catch {
      // Ignore storage error
    }

    const body = document.body;
    body.classList.toggle('dark-mode', prefs.theme === 'dark');
    body.classList.toggle('sepia-mode', prefs.theme === 'sepia');
    body.classList.toggle('high-contrast', prefs.contrastMode === 'high');
    body.classList.toggle('cvd-protanopia', prefs.colorVisionMode === 'protanopia');
    body.classList.toggle('cvd-deuteranopia', prefs.colorVisionMode === 'deuteranopia');
    body.classList.toggle('cvd-tritanopia', prefs.colorVisionMode === 'tritanopia');
    body.classList.toggle('large-controls', Boolean(prefs.largeControls));
    body.classList.toggle('simplified-ui', Boolean(prefs.simplifiedUi));
  }, [prefs]);

  useEffect(() => {
    try {
      localStorage.setItem(META_STORAGE_KEY, JSON.stringify(backendMeta));
    } catch {
      // Ignore storage error
    }
  }, [backendMeta]);

  const updatePreference = useCallback((key, value) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
  }, []);

  const updatePreferences = useCallback((patch) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleTheme = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const applyServerPreferences = useCallback(
    (serverPrefs) => {
      if (!serverPrefs || typeof serverPrefs !== 'object') return;
      const mapped = fromBackendPreferences(serverPrefs);
      setPrefs(mapped.frontendPrefs);
      setBackendMeta(mapped.backendMeta);
      if (mapped.language) {
        setLanguage(mapped.language);
      }
    },
    [setLanguage]
  );

  // Reset modifies local preferences only; database is updated only on explicit Save.
  const resetPreferences = useCallback(() => {
    setPrefs(DEFAULT_PREFERENCES);
  }, []);

  const syncWithServer = useCallback(async () => {
    const token = localStorage.getItem('clarity_token');
    if (!token) return { ok: false };
    try {
      const res = await api.get('/preferences');
      const data = unwrapEnvelope(res);
      if (data?.preferences) {
        applyServerPreferences(data.preferences);
      }
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: getApiErrorMessage(err, 'Could not load saved preferences.'),
      };
    }
  }, [applyServerPreferences]);

  const savePreferencesToServer = useCallback(async () => {
    const token = localStorage.getItem('clarity_token');
    if (!token) {
      return { ok: false, error: 'Sign in to save preferences to your account.' };
    }
    try {
      const payload = toBackendPreferences(prefs, { ...backendMeta, language });
      const res = await api.put('/preferences', payload);
      const data = unwrapEnvelope(res, 'Could not save preferences.');
      if (data?.preferences) {
        applyServerPreferences(data.preferences);
      }
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: getApiErrorMessage(err, 'Could not save preferences.'),
      };
    }
  }, [prefs, backendMeta, language, applyServerPreferences]);

  return (
    <PreferencesContext.Provider
      value={{
        ...prefs,
        preferences: prefs,
        backendMeta,
        setTheme: (val) => updatePreference('theme', val),
        setContrastMode: (val) => updatePreference('contrastMode', val),
        setFontFamily: (val) => updatePreference('fontFamily', val),
        setFontSize: (val) => updatePreference('fontSize', Number(val)),
        setLineHeight: (val) => updatePreference('lineHeight', Number(val)),
        setLetterSpacing: (val) => updatePreference('letterSpacing', val),
        setReadingWidth: (val) => updatePreference('readingWidth', Number(val)),
        setFocusLine: (val) => updatePreference('focusLine', Boolean(val)),
        setReadingRuler: (val) => updatePreference('readingRuler', Boolean(val)),
        setParagraphFocus: (val) => updatePreference('paragraphFocus', Boolean(val)),
        setDimSurroundings: (val) => updatePreference('dimSurroundings', Boolean(val)),
        setBionicReading: (val) => updatePreference('bionicReading', Boolean(val)),
        setColorVisionMode: (val) => updatePreference('colorVisionMode', val),
        setBrightness: (val) => updatePreference('brightness', Number(val)),
        setLargeControls: (val) => updatePreference('largeControls', Boolean(val)),
        setSimplifiedUi: (val) => updatePreference('simplifiedUi', Boolean(val)),
        toggleTheme,
        updatePreference,
        updatePreferences,
        resetPreferences,
        syncWithServer,
        savePreferencesToServer,
        persistToServer: savePreferencesToServer,
        applyServerPreferences,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
};

export const usePreferences = () => {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error('usePreferences must be used within PreferencesContextProvider');
  return ctx;
};
