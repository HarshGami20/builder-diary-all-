import React, { createContext, useContext, useEffect, useState } from "react";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const PIN_KEY = "realestate_app_pin";
const PIN_ENABLED_KEY = "realestate_app_pin_enabled";

const store = {
  async get(key: string): Promise<string | null> {
    if (Platform.OS === "web") {
      return localStorage.getItem(key);
    }
    return SecureStore.getItemAsync(key);
  },
  async set(key: string, value: string): Promise<void> {
    if (Platform.OS === "web") {
      localStorage.setItem(key, value);
      return;
    }
    await SecureStore.setItemAsync(key, value);
  },
  async remove(key: string): Promise<void> {
    if (Platform.OS === "web") {
      localStorage.removeItem(key);
      return;
    }
    await SecureStore.deleteItemAsync(key);
  },
};

interface AuthContextType {
  isAuthenticated: boolean;
  hasPin: boolean | null;
  setupPin: (pin: string) => Promise<void>;
  login: (pin: string) => Promise<boolean>;
  logout: () => void;
  verifyPin: (pin: string) => Promise<boolean>;
  resetPin: (newPin: string) => Promise<void>;
  disablePin: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasPin, setHasPin] = useState<boolean | null>(null);

  useEffect(() => {
    Promise.all([store.get(PIN_KEY), store.get(PIN_ENABLED_KEY)])
      .then(([pinVal, pinEnabled]) => {
        if (pinEnabled === "false") {
          setHasPin(false);
          setIsAuthenticated(true);
        } else if (pinVal !== null) {
          setHasPin(true);
        } else {
          setHasPin(false);
          setIsAuthenticated(true);
        }
      })
      .catch(() => {
        setHasPin(false);
        setIsAuthenticated(true);
      });
  }, []);

  async function setupPin(pin: string) {
    await store.set(PIN_KEY, pin);
    await store.set(PIN_ENABLED_KEY, "true");
    setHasPin(true);
    setIsAuthenticated(true);
  }

  async function login(pin: string): Promise<boolean> {
    const stored = await store.get(PIN_KEY);
    if (stored === pin) {
      setIsAuthenticated(true);
      return true;
    }
    return false;
  }

  function logout() {
    setIsAuthenticated(false);
  }

  async function verifyPin(pin: string): Promise<boolean> {
    const stored = await store.get(PIN_KEY);
    return stored === pin;
  }

  async function resetPin(newPin: string): Promise<void> {
    await store.set(PIN_KEY, newPin);
    await store.set(PIN_ENABLED_KEY, "true");
    setHasPin(true);
  }

  async function disablePin(): Promise<void> {
    await store.remove(PIN_KEY);
    await store.set(PIN_ENABLED_KEY, "false");
    setHasPin(false);
    setIsAuthenticated(true);
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, hasPin, setupPin, login, logout, verifyPin, resetPin, disablePin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
