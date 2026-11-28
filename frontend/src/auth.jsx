import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, tokens } from './api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(tokens.has());

  const loadMe = useCallback(async () => {
    try {
      setUser(await api('/auth/me/'));
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tokens.has()) loadMe();
    const onLogout = () => setUser(null);
    window.addEventListener('md:logout', onLogout);
    return () => window.removeEventListener('md:logout', onLogout);
  }, [loadMe]);

  const login = async (username, password) => {
    const t = await api('/auth/login/', { method: 'POST', body: { username, password }, auth: false });
    tokens.set(t);
    await loadMe();
  };

  const register = async (form) => {
    await api('/auth/register/', { method: 'POST', body: form, auth: false });
    await login(form.username, form.password);
  };

  const logout = () => { tokens.clear(); setUser(null); };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
