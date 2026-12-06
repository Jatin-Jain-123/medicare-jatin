import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, TOKEN_KEY } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  // Restore the session from a stored token (validated by the server, not trusted blindly).
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    api
      .get('/auth/me')
      .then((res) => setUser(res.data))
      .catch(() => logout())
      .finally(() => setBooting(false));
  }, [logout]);

  useEffect(() => {
    window.addEventListener('medicare:unauthorized', logout);
    return () => window.removeEventListener('medicare:unauthorized', logout);
  }, [logout]);

  const startSession = useCallback(({ token, user: profile }) => {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(profile);
    return profile;
  }, []);

  const login = useCallback(
    async (credentials) => startSession((await api.post('/auth/login', credentials)).data),
    [startSession],
  );
  const register = useCallback(
    async (payload) => startSession((await api.post('/auth/register', payload)).data),
    [startSession],
  );
  const refreshUser = useCallback(async () => setUser((await api.get('/auth/me')).data), []);

  const value = useMemo(
    () => ({ user, booting, login, register, logout, refreshUser, setUser }),
    [user, booting, login, register, logout, refreshUser],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
