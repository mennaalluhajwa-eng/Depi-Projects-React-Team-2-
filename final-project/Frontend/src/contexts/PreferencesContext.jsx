import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { makeT } from "../services/i18n";
import { API_BASE, getPreferences, updatePreferences } from "../services/api";
import { DEFAULTS, normalizePreferences, prefsEqual, serializePreferences } from "../services/preferences";
import { useAuth } from "./AuthContext";

export { DEFAULTS };

const KEY = "clarity.prefs.v1";
const FONTS = {
  default: "var(--font-sans)",
  atkinson: "'Atkinson Hyperlegible', var(--font-sans)",
  serif: "Georgia, 'Times New Roman', serif",
};

function loadLocal() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    return normalizePreferences(JSON.parse(raw));
  } catch {
    return DEFAULTS;
  }
}

function saveLocal(prefs) {
  try {
    localStorage.setItem(KEY, JSON.stringify(serializePreferences(prefs)));
  } catch {
    /* storage unavailable */
  }
}

function extractPrefsFromResponse(data) {
  if (!data || typeof data !== "object") return null;
  if ("theme" in data) return normalizePreferences(data);
  if (data.preferences && typeof data.preferences === "object") return normalizePreferences(data.preferences);
  return null;
}

const Ctx = createContext(null);
export const usePrefs = () => useContext(Ctx);

export function PreferencesProvider({ children }) {
  const { isAuthenticated, accessToken, user, signOut, updateUserPreferences } = useAuth();
  const [prefs, setPrefs] = useState(loadLocal);
  const [savedPrefs, setSavedPrefs] = useState(null);
  const [loadingPrefs, setLoadingPrefs] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const prevAuthRef = useRef(false);

  // Sync local/server state cleanly when switching between Guest and Registered user.
  useLayoutEffect(() => {
    const wasAuth = prevAuthRef.current;
    prevAuthRef.current = isAuthenticated;

    if (isAuthenticated && !wasAuth) {
      const initial = user?.preferences ? normalizePreferences(user.preferences) : DEFAULTS;
      setPrefs(initial);
      setSavedPrefs(initial);
      setSaveError("");
      setSaveSuccess(false);
      setLoadError("");
    } else if (!isAuthenticated && wasAuth) {
      setPrefs(loadLocal());
      setSavedPrefs(null);
      setLoadingPrefs(false);
      setSaving(false);
      setLoadError("");
      setSaveError("");
      setSaveSuccess(false);
    }
  }, [isAuthenticated, user?.preferences]);

  // Load authoritative saved preferences from Backend for Registered users.
  useEffect(() => {
    if (!isAuthenticated || !accessToken || !API_BASE) return;
    let active = true;
    setLoadingPrefs(true);
    setLoadError("");

    getPreferences(accessToken)
      .then((data) => {
        if (!active) return;
        const remote = extractPrefsFromResponse(data);
        if (remote) {
          setPrefs(remote);
          setSavedPrefs(remote);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 401 || err?.status === 403 || err?.code === "UNAUTHORIZED") {
          signOut();
          return;
        }
        setLoadError(err?.message || "Could not load saved preferences.");
      })
      .finally(() => {
        if (active) setLoadingPrefs(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, accessToken, signOut]);

  useLayoutEffect(() => {
    const r = document.documentElement;
    r.dataset.theme = prefs.theme;
    r.dataset.bsTheme = prefs.theme === "dark" || prefs.theme === "xcontrast" ? "dark" : "light";
    r.dataset.cvd = prefs.colorMode;
    r.dataset.large = String(prefs.largerButtons);
    r.dataset.simple = String(prefs.simplified);
    r.lang = prefs.language;
    r.dir = prefs.language === "ar" ? "rtl" : "ltr";
    r.style.fontSize = `${(16 * prefs.uiScale) / 100}px`;
    // Interface scaling affects chrome. Reading text has its own pixel setting.
    r.style.setProperty("--reader-size", `${prefs.fontSize}px`);
    r.style.setProperty("--reader-lh", String(prefs.lineHeight));
    r.style.setProperty("--reader-ls", `${prefs.letterSpacing}em`);
    r.style.setProperty("--reader-font", FONTS[prefs.fontFamily] || FONTS.default);
    r.style.setProperty("--brightness", String(prefs.brightness / 100));

    if (!isAuthenticated) {
      saveLocal(prefs);
    }
  }, [prefs, isAuthenticated]);

  const markEdited = useCallback(() => {
    setSaveError("");
    setSaveSuccess(false);
  }, []);

  const update = useCallback(
    (patch) => {
      markEdited();
      setPrefs((p) => normalizePreferences({ ...p, ...patch }));
    },
    [markEdited],
  );

  const toggleFocus = useCallback(
    (k) => {
      markEdited();
      setPrefs((p) => ({ ...p, focus: { ...p.focus, [k]: !p.focus[k] } }));
    },
    [markEdited],
  );

  const setVoice = useCallback(
    (lang, uri) => {
      markEdited();
      setPrefs((p) => ({ ...p, voices: { ...p.voices, [lang]: uri } }));
    },
    [markEdited],
  );

  const reset = useCallback(() => {
    markEdited();
    setPrefs(DEFAULTS);
  }, [markEdited]);

  const savePreferences = useCallback(async () => {
    if (!isAuthenticated || !accessToken) return false;
    setSaving(true);
    setSaveError("");
    setSaveSuccess(false);
    try {
      const payload = serializePreferences(prefs);
      const data = await updatePreferences(accessToken, payload);
      const saved = extractPrefsFromResponse(data) || payload;
      setPrefs(saved);
      setSavedPrefs(saved);
      updateUserPreferences?.(saved);
      setSaveSuccess(true);
      return true;
    } catch (err) {
      if (err?.status === 401 || err?.status === 403 || err?.code === "UNAUTHORIZED") {
        signOut();
        return false;
      }
      setSaveError(err?.message || "Could not save your preferences.");
      return false;
    } finally {
      setSaving(false);
    }
  }, [isAuthenticated, accessToken, prefs, signOut, updateUserPreferences]);

  const isDirty = isAuthenticated && savedPrefs ? !prefsEqual(prefs, savedPrefs) : false;
  const t = useMemo(() => makeT(prefs.language), [prefs.language]);

  return (
    <Ctx.Provider
      value={{
        prefs,
        update,
        toggleFocus,
        setVoice,
        reset,
        savePreferences,
        isAuthenticated,
        isDirty,
        loadingPrefs,
        saving,
        loadError,
        saveError,
        saveSuccess,
        t,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
