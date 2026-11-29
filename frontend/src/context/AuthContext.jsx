import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api';

const AuthContext = createContext();
export function AuthProvider({ children }) {
 const [user, setUser] = useState(() => {
  try {
   if (!localStorage.getItem('token')) return null;
   return JSON.parse(localStorage.getItem('user'));
  } catch { return null; }
 });
 useEffect(() => {
  const onUnauthorized = () => setUser(null);
  window.addEventListener('auth:unauthorized', onUnauthorized);
  return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
 }, []);
 const saveLogin = (data) => { localStorage.setItem('token', data.token); localStorage.setItem('user', JSON.stringify(data.user)); setUser(data.user); };
 const login = async (email, password) => { const res = await api.post('/auth/login', { email, password }); saveLogin(res.data); return res.data.user; };
 const signup = async (form) => { const res = await api.post('/auth/register', form); saveLogin(res.data); return res.data.user; };
 const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null); };
 return <AuthContext.Provider value={{ user, login, signup, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
