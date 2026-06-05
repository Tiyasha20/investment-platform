import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { fetchMe, loginUser, registerUser } from '../api/auth.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('accessToken')));

  const persistSession = useCallback((payload) => {
    localStorage.setItem('accessToken', payload.tokens.accessToken);
    localStorage.setItem('refreshToken', payload.tokens.refreshToken);
    setUser(payload.user);
  }, []);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      if (!localStorage.getItem('accessToken')) return setLoading(false);

      try {
        const currentUser = await fetchMe();
        if (active) setUser(currentUser);
      } catch (error) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      } finally {
        if (active) setLoading(false);
      }
    }

    hydrate();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (payload) => {
      const response = await loginUser(payload);
      persistSession(response);
      toast.success('Signed in');
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const response = await registerUser(payload);
      persistSession(response);
      toast.success('Account created');
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUser(null);
    toast.success('Signed out');
  }, []);

  const value = useMemo(() => ({ user, loading, login, register, logout, setUser }), [user, loading, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuthContext must be used inside AuthProvider');
  return value;
}
