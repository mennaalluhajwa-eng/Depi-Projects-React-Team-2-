import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, getApiErrorMessage, unwrapEnvelope } from '../services/api';

const AuthContext = createContext(null);

const loadStoredUser = () => {
  try {
    const raw = localStorage.getItem('clarity_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const normalizeAuthUser = (serverUser, fallbackName = '') => ({
  ...serverUser,
  fullName: serverUser?.name || serverUser?.fullName || fallbackName,
  isGuest: false,
});

export const AuthContextProvider = ({ children }) => {
  const [user, setUser] = useState(loadStoredUser);
  const [loading, setLoading] = useState(true);

  const isGuest = Boolean(user?.isGuest);
  const isAuthenticated = Boolean(user && !user.isGuest && localStorage.getItem('clarity_token'));

  useEffect(() => {
    let active = true;
    const verifySession = async () => {
      const token = localStorage.getItem('clarity_token');
      if (!token) {
        if (active) setLoading(false);
        return;
      }
      try {
        const res = await api.get('/me');
        const data = unwrapEnvelope(res);
        if (active && data?.user) {
          const verifiedUser = normalizeAuthUser(data.user);
          setUser(verifiedUser);
          localStorage.setItem('clarity_user', JSON.stringify(verifiedUser));
        }
      } catch (err) {
        if (err?.response?.status === 401 || err?.response?.status === 403) {
          localStorage.removeItem('clarity_token');
          localStorage.removeItem('clarity_user');
          if (active) setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    verifySession();
    return () => {
      active = false;
    };
  }, []);

  const loginUser = useCallback(async ({ email, password }) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token, user: serverUser } = unwrapEnvelope(res, 'Unable to sign in.');
      const loggedInUser = normalizeAuthUser(serverUser);
      localStorage.setItem('clarity_token', token);
      localStorage.setItem('clarity_user', JSON.stringify(loggedInUser));
      setUser(loggedInUser);
      return { ok: true, user: loggedInUser };
    } catch (err) {
      return {
        ok: false,
        error: getApiErrorMessage(err, 'Unable to sign in. Please check your credentials.'),
      };
    }
  }, []);

  const registerUser = useCallback(async ({ fullName, email, password, preferences }) => {
    try {
      const payload = {
        name: fullName,
        email,
        password,
        ...(preferences ? { preferences } : {}),
      };
      const res = await api.post('/auth/register', payload);
      const { token, user: serverUser } = unwrapEnvelope(res, 'Unable to create account.');
      const registeredUser = normalizeAuthUser(serverUser, fullName);
      localStorage.setItem('clarity_token', token);
      localStorage.setItem('clarity_user', JSON.stringify(registeredUser));
      setUser(registeredUser);
      return { ok: true, user: registeredUser };
    } catch (err) {
      return {
        ok: false,
        error: getApiErrorMessage(err, 'Unable to create account. Please try again.'),
      };
    }
  }, []);

  const loginAsGuest = useCallback(() => {
    const guestUser = {
      id: `guest-${Date.now()}`,
      fullName: 'Guest Reader',
      email: '',
      isGuest: true,
    };
    localStorage.removeItem('clarity_token');
    localStorage.setItem('clarity_user', JSON.stringify(guestUser));
    setUser(guestUser);
    return guestUser;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('clarity_token');
    localStorage.removeItem('clarity_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isGuest,
        isAuthenticated,
        loading,
        loginUser,
        registerUser,
        loginAsGuest,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthContextProvider');
  return ctx;
};
