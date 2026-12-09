import React, { createContext, useContext, useState } from 'react';

interface AuthState {
  userEmail: string | null;
  token: string | null;
  login: (email: string, token?: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userEmail, setUserEmail] = useState<string | null>(() =>
    localStorage.getItem('organic_user_email')
  );
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('organic_auth_token')
  );

  const login = (email: string, nextToken?: string) => {
    localStorage.setItem('organic_user_email', email);
    setUserEmail(email);
    if (nextToken) {
      localStorage.setItem('organic_auth_token', nextToken);
      setToken(nextToken);
    }
  };

  const logout = () => {
    localStorage.removeItem('organic_user_email');
    localStorage.removeItem('organic_auth_token');
    setUserEmail(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ userEmail, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
