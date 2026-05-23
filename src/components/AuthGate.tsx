"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

const AUTH_KEY = "mem_authed";

interface AuthContextType {
  isAuthed: boolean;
  isLoading: boolean;
  login: (code: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  isAuthed: false,
  isLoading: true,
  login: async () => false,
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthed, setIsAuthed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsAuthed(localStorage.getItem(AUTH_KEY) === "1");
    setIsLoading(false);
  }, []);

  const login = async (code: string): Promise<boolean> => {
    // Check invite code client-side
    if (code === "ourmemories2024") {
      localStorage.setItem(AUTH_KEY, "1");
      setIsAuthed(true);
      return true;
    }
    return false;
  };

  const logout = async () => {
    localStorage.removeItem(AUTH_KEY);
    setIsAuthed(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthed, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
