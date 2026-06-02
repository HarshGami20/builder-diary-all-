import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Application from "expo-application";
import { Platform } from "react-native";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

async function getDeviceId(): Promise<string> {
  try {
    if (Platform.OS === "ios") {
      return (await Application.getIosIdForVendorAsync()) ?? "unknown-ios";
    }
    if (Platform.OS === "android") {
      return Application.getAndroidId() ?? "unknown-android";
    }
  } catch {}
  return "web";
}

const STORAGE_KEY = "re_license";

export const FREE_LIMITS = {
  projects: 1,
  units: 5,
  expenses: 5,
  investors: 2,
};

interface LicenseData {
  licenseKey: string;
  phoneNo: string;
  approvedAt: string;
}

interface LicenseContextType {
  isLicensed: boolean;
  licenseData: LicenseData | null;
  activating: boolean;
  freeLimits: typeof FREE_LIMITS;
  activateLicense: (key: string, phone: string) => Promise<{ success: boolean; message: string }>;
}

const LicenseContext = createContext<LicenseContextType | null>(null);

export function LicenseProvider({ children }: { children: React.ReactNode }) {
  const [isLicensed, setIsLicensed] = useState(false);
  const [licenseData, setLicenseData] = useState<LicenseData | null>(null);
  const [activating, setActivating] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (!raw) return;
      try {
        const data = JSON.parse(raw) as LicenseData;
        setLicenseData(data);
        setIsLicensed(true);
      } catch {}
    });
  }, []);

  const activateLicense = useCallback(
    async (key: string, phone: string): Promise<{ success: boolean; message: string }> => {
      setActivating(true);
      try {
        const deviceId = await getDeviceId();
        const res = await fetch("https://admin.hajri.app/api/license_keys_approve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            license_key: key.trim().toUpperCase(),
            phone_no: phone.trim(),
            device_id: deviceId,
          }),
        });
        const json = (await res.json()) as {
          message: string;
          status: number;
          data?: {
            license_key: string;
            phone_no: string;
            is_approve: number;
            approved_at: string;
          };
        };
        if (json.status === 1 && json.data) {
          const data: LicenseData = {
            licenseKey: json.data.license_key,
            phoneNo: json.data.phone_no,
            approvedAt: json.data.approved_at,
          };
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
          setLicenseData(data);
          setIsLicensed(true);
          return { success: true, message: "License activated successfully! All limits removed." };
        }
        return { success: false, message: json.message || "License key not approved." };
      } catch {
        return { success: false, message: "Network error. Check your connection and try again." };
      } finally {
        setActivating(false);
      }
    },
    []
  );

  return (
    <LicenseContext.Provider value={{ isLicensed, licenseData, activating, freeLimits: FREE_LIMITS, activateLicense }}>
      {children}
    </LicenseContext.Provider>
  );
}

export function useLicense() {
  const ctx = useContext(LicenseContext);
  if (!ctx) throw new Error("useLicense must be used within LicenseProvider");
  return ctx;
}
