import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiRequest, configureApi } from "@/lib/api";

const ACCESS_KEY = "bd_access_token";
const REFRESH_KEY = "bd_refresh_token";
const USER_KEY = "bd_user";

export interface SessionUser {
  id: string;
  phone: string;
  name?: string | null;
}

interface SessionContextType {
  user: SessionUser | null;
  isLoggedIn: boolean;
  loading: boolean;
  accessToken: string | null;
  sendOtp: (phone: string) => Promise<{ success: boolean; message: string }>;
  verifyOtp: (phone: string, otp: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
}

const SessionContext = createContext<SessionContextType | null>(null);

const secureStore = {
  async get(key: string): Promise<string | null> {
    if (Platform.OS === "web") return localStorage.getItem(key);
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

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(async () => {
    await Promise.all([
      secureStore.remove(ACCESS_KEY),
      secureStore.remove(REFRESH_KEY),
      AsyncStorage.removeItem(USER_KEY),
    ]);
    setAccessToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    configureApi({
      getToken: () => accessToken,
      onUnauthorized: () => {
        void clearSession();
      },
    });
  }, [accessToken, clearSession]);

  useEffect(() => {
    Promise.all([
      secureStore.get(ACCESS_KEY),
      AsyncStorage.getItem(USER_KEY),
    ])
      .then(([token, userRaw]) => {
        if (token && userRaw) {
          setAccessToken(token);
          setUser(JSON.parse(userRaw) as SessionUser);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const sendOtp = useCallback(async (phone: string) => {
    try {
      await apiRequest("/auth/otp/send", {
        method: "POST",
        body: { phone },
        skipAuth: true,
      });
      return { success: true, message: "OTP sent to your WhatsApp" };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to send OTP";
      return { success: false, message };
    }
  }, []);

  const verifyOtp = useCallback(async (phone: string, otp: string) => {
    try {
      const res = await apiRequest<{
        accessToken: string;
        refreshToken: string;
        user: SessionUser;
      }>("/auth/otp/verify", {
        method: "POST",
        body: { phone, otp },
        skipAuth: true,
      });
      await secureStore.set(ACCESS_KEY, res.accessToken);
      await secureStore.set(REFRESH_KEY, res.refreshToken);
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(res.user));
      setAccessToken(res.accessToken);
      setUser(res.user);
      return { success: true, message: "Login successful" };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Invalid OTP";
      return { success: false, message };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      const refreshToken = await secureStore.get(REFRESH_KEY);
      if (accessToken) {
        await apiRequest("/auth/logout", {
          method: "POST",
          body: { refreshToken },
          token: accessToken,
        }).catch(() => {});
      }
    } finally {
      await clearSession();
    }
  }, [accessToken, clearSession]);

  return (
    <SessionContext.Provider
      value={{
        user,
        isLoggedIn: !!user && !!accessToken,
        loading,
        accessToken,
        sendOtp,
        verifyOtp,
        logout,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}
