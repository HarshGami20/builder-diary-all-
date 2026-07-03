import * as Application from "expo-application";
import * as Linking from "expo-linking";
import React, { useEffect, useState } from "react";
import { Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useLanguage } from "@/context/LanguageContext";
import { useNetwork } from "@/context/NetworkContext";
import { apiRequest } from "@/lib/api";
import { useColors } from "@/hooks/useColors";

interface UpdateInfo {
  updateRequired: boolean;
  forceUpdate: boolean;
  cancellable: boolean;
  releaseNotes?: string | null;
  storeUrl?: string | null;
  latestVersion: string;
}

const DISMISS_KEY = "bd_update_dismissed";

export default function UpdateModal() {
  const colors = useColors();
  const { t } = useLanguage();
  const { isConnected } = useNetwork();
  const [info, setInfo] = useState<UpdateInfo | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!isConnected) return;
    const version = Application.nativeApplicationVersion ?? "1.0.0";
    const platform = Platform.OS === "ios" ? "ios" : Platform.OS === "android" ? "android" : "web";
    apiRequest<UpdateInfo>(`/app/update?version=${version}&platform=${platform}`, {
      skipAuth: true,
    })
      .then(setInfo)
      .catch(() => {});
  }, [isConnected]);

  if (!info?.updateRequired || dismissed) return null;
  if (!info.forceUpdate && !info.cancellable) return null;

  const canDismiss = info.cancellable && !info.forceUpdate;

  return (
    <Modal visible transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.text }]}>
            {info.forceUpdate ? t("updateRequired") : t("updateAvailable")}
          </Text>
          {info.releaseNotes ? (
            <Text style={[styles.notes, { color: colors.mutedForeground }]}>{info.releaseNotes}</Text>
          ) : null}
          <Text style={[styles.version, { color: colors.mutedForeground }]}>
            {t("latestVersion")}: {info.latestVersion}
          </Text>
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: colors.primary }]}
            onPress={() => {
              if (info.storeUrl) void Linking.openURL(info.storeUrl);
            }}
          >
            <Text style={styles.btnText}>{t("updateNow")}</Text>
          </TouchableOpacity>
          {canDismiss ? (
            <TouchableOpacity onPress={() => setDismissed(true)} style={styles.dismiss}>
              <Text style={{ color: colors.mutedForeground }}>{t("later")}</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: { borderRadius: 16, padding: 24, width: "100%", maxWidth: 360, gap: 12 },
  title: { fontSize: 20, fontFamily: "Inter_700Bold", textAlign: "center" },
  notes: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20, textAlign: "center" },
  version: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  btn: { height: 48, borderRadius: 12, alignItems: "center", justifyContent: "center", marginTop: 8 },
  btnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  dismiss: { alignItems: "center", paddingVertical: 8 },
});
