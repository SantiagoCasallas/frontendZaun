import { createContext, useContext, useMemo, useState } from 'react';
import { api } from '../services/socialApi.js';
import { authStorage } from '../utils/authStorage.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => authStorage.getSession());

  async function login(credentials) {
    const usuario = await api.login(credentials);
    authStorage.setSession(usuario);
    setSession(usuario);
    return usuario;
  }

  function logout() {
    authStorage.clearSession();
    setSession(null);
  }

  const value = useMemo(
    () => ({
      session,
      isAuthenticated: Boolean(session?.consecUser),
      login,
      logout,
    }),
    [session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
}