import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from '../api/client';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const refresh = async () => {
    setError(null);
    setLoading(true);
    try { setUser(getToken() ? await api('/user') : null); }
    catch (e) { if (e.status !== 401) setError(e); }
    finally { setLoading(false); }
  };
  useEffect(() => {
    refresh();
    const expire = () => { setToken(null); setUser(null); };
    window.addEventListener('auth-expired', expire);
    return () => window.removeEventListener('auth-expired', expire);
  }, []);
  const authenticate = async (mode, values) => {
    const result = await api(`/${mode}`, { method: 'POST', body: values });
    setToken(result.token);
    setUser(result.user);
    return result.user;
  };
  const logout = async () => {
    await api('/logout', { method: 'POST' });
    setToken(null);
    setUser(null);
  };
  return <AuthContext.Provider value={{ user, loading, error, refresh, authenticate, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
