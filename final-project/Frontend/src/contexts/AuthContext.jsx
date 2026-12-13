import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { API_BASE, getMe, loginUser, registerUser } from "../services/api";
import { normalizePreferences } from "../services/preferences";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

const USER_KEY = "clarity.user.v1";
const TOKEN_KEY = "clarity.token.v1";

function sanitizeUser(raw) {
  if (!raw || typeof raw !== "object" || !raw.email) return null;
  return {
    id: raw.id ?? raw._id ?? "",
    name: typeof raw.name === "string" && raw.name.trim() ? raw.name.trim() : raw.email.split("@")[0],
    email: String(raw.email).toLowerCase(),
    preferences: raw.preferences ? normalizePreferences(raw.preferences) : undefined,
  };
}

function readStoredSession() {
  try {
    const token = localStorage.getItem(TOKEN_KEY) || "";
    if (!token) {
      localStorage.removeItem(USER_KEY);
      return { token: "", user: null };
    }
    const user = sanitizeUser(JSON.parse(localStorage.getItem(USER_KEY) || "null"));
    return { token, user };
  } catch {
    return { token: "", user: null };
  }
}

export function AuthProvider({ children }) {
  const [initial] = useState(readStoredSession);
  const [accessToken, setAccessToken] = useState(initial.token);
  const [user, setUser] = useState(initial.user);
  const [authLoading, setAuthLoading] = useState(Boolean(initial.token && API_BASE));
  const skipVerifyTokenRef = useRef("");

  const persistSession = useCallback((token, rawUser) => {
    const cleanUser = sanitizeUser(rawUser);
    if (!token || !cleanUser) throw new Error("Invalid authentication response from server.");
    skipVerifyTokenRef.current = token;
    setAccessToken(token);
    setUser(cleanUser);
    try {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(cleanUser));
    } catch {
      /* Storage unavailable */
    }
    return { token, user: cleanUser };
  }, []);

  const signOut = useCallback(() => {
    setAccessToken("");
    setUser(null);
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {
      /* Storage unavailable */
    }
  }, []);

  useEffect(() => {
    if (!accessToken || !API_BASE) {
      setAuthLoading(false);
      return;
    }
    if (skipVerifyTokenRef.current === accessToken) {
      skipVerifyTokenRef.current = "";
      setAuthLoading(false);
      return;
    }
    let active = true;
    setAuthLoading(true);
    getMe(accessToken)
      .then((data) => {
        if (!active) return;
        const cleanUser = sanitizeUser(data?.user);
        if (!cleanUser) {
          signOut();
          return;
        }
        setUser(cleanUser);
        try {
          localStorage.setItem(USER_KEY, JSON.stringify(cleanUser));
        } catch {
          /* Storage unavailable */
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 401 || err?.status === 403 || err?.code === "UNAUTHORIZED") {
          signOut();
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, [accessToken, signOut]);

  const login = useCallback(
    async ({ email, password }) => {
      const data = await loginUser({ email, password });
      return persistSession(data?.token, data?.user);
    },
    [persistSession],
  );

  const register = useCallback(
    async ({ name, email, password, preferences }) => {
      const data = await registerUser({ name, email, password, preferences });
      return persistSession(data?.token, data?.user);
    },
    [persistSession],
  );

  const updateUserPreferences = useCallback((nextPrefs) => {
    const normalized = normalizePreferences(nextPrefs);
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, preferences: normalized };
      try {
        localStorage.setItem(USER_KEY, JSON.stringify(updated));
      } catch {
        /* Storage unavailable */
      }
      return updated;
    });
  }, []);

  const value = {
    user,
    accessToken,
    authLoading,
    isAuthenticated: Boolean(accessToken && user),
    login,
    register,
    signOut,
    updateUserPreferences,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
