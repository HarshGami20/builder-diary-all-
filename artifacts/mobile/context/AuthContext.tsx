import React, { createContext, useContext, useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";

const PIN_KEY = "realestate_app_pin";

interface AuthContextType {
  isAuthenticated: boolean;
  hasPin: boolean | null;
  setupPin: (pin: string) => Promise<void>;
  login: (pin: string) => Promise<boolean>;
  logout: () => void;
  resetPin: (currentPin: string, newPin: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasPin, setHasPin] = useState<boolean | null>(null);

  useEffect(() => {
    SecureStore.getItemAsync(PIN_KEY)
      .then((pin) => setHasPin(pin !== null))
      .catch(() => setHasPin(false));
  }, []);

  async function setupPin(pin: string) {
    await SecureStore.setItemAsync(PIN_KEY, pin);
    setHasPin(true);
    setIsAuthenticated(true);
  }

  async function login(pin: string): Promise<boolean> {
    const stored = await SecureStore.getItemAsync(PIN_KEY);
    if (stored === pin) {
      setIsAuthenticated(true);
      return true;
    }
    return false;
  }

  function logout() {
    setIsAuthenticated(false);
  }

  async function resetPin(currentPin: string, newPin: string): Promise<boolean> {
    const stored = await SecureStore.getItemAsync(PIN_KEY);
    if (stored !== currentPin) return false;
    await SecureStore.setItemAsync(PIN_KEY, newPin);
    return true;
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, hasPin, setupPin, login, logout, resetPin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
