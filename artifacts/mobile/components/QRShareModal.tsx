import { Check, Copy, QrCode, Share2, X } from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Clipboard,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import type { ProjectExportPayload } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { exportProjectBackup } from "@/utils/backup";

if (!process.env.EXPO_PUBLIC_DOMAIN) {
  console.warn("[QRShareModal] EXPO_PUBLIC_DOMAIN is not set; hosted-link QR will not work.");
}
const API_BASE = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`
  : null;

const MAX_DIRECT_CHARS = 2800;

interface Props {
  visible: boolean;
  project: { id: string; name: string };
  onClose: () => void;
  exportProject: (projectId: string) => Promise<ProjectExportPayload>;
}

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "qr"; value: string; mode: "direct" | "link"; expiresAt?: number }
  | { kind: "error"; message: string };

export default function QRShareModal({ visible, project, onClose, exportProject }: Props) {
  const colors = useColors();
  const [state, setState] = useState<State>({ kind: "idle" });
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    if (!visible) {
      setState({ kind: "idle" });
      setCopied(false);
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    generate();
  }, [visible]);

  useEffect(() => {
    if (state.kind !== "qr" || !state.expiresAt) return;
    const tick = () => {
      const ms = state.expiresAt! - Date.now();
      if (ms <= 0) {
        setTimeLeft("Expired");
        if (timerRef.current) clearInterval(timerRef.current);
        return;
      }
      const m = Math.floor(ms / 60000);
      const s = Math.floor((ms % 60000) / 1000);
      setTimeLeft(`${m}m ${s}s`);
    };
    tick();
    timerRef.current = setInterval(tick, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [state]);

  async function generate() {
    setState({ kind: "loading" });
    try {
      const payload = await exportProject(project.id);
      const json = JSON.stringify(payload);

      if (json.length <= MAX_DIRECT_CHARS) {
        setState({ kind: "qr", value: json, mode: "direct" });
        return;
      }

      if (!API_BASE) {
        throw new Error("Server URL is not configured. Cannot upload large project. Try sharing as a file instead.");
      }

      const res = await fetch(`${API_BASE}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload, projectName: project.name }),
      });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data = (await res.json()) as { token: string; expiresInMs: number };
      const shareUrl = `${API_BASE}/share/${data.token}`;
      setState({ kind: "qr", value: shareUrl, mode: "link", expiresAt: Date.now() + data.expiresInMs });
    } catch (e) {
      setState({ kind: "error", message: e instanceof Error ? e.message : "Unknown error" });
    }
  }

  async function handleShareFile() {
    try {
      const payload = await exportProject(project.id);
      await exportProjectBackup(payload, project.name);
    } catch {
      Alert.alert("Error", "Could not share project file.");
    }
  }

  function handleCopy() {
    if (state.kind !== "qr") return;
    Clipboard.setString(state.value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.sheet, { backgroundColor: colors.card }]}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <QrCode size={20} color={colors.primary} />
              <Text style={[styles.title, { color: colors.foreground }]}>Share via QR</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <X size={20} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            <Text style={[styles.projectName, { color: colors.foreground }]} numberOfLines={1}>
              {project.name}
            </Text>

            {state.kind === "idle" || state.kind === "loading" ? (
              <View style={styles.placeholder}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[styles.hint, { color: colors.mutedForeground }]}>
                  Preparing QR code…
                </Text>
              </View>
            ) : state.kind === "error" ? (
              <View style={styles.placeholder}>
                <Text style={[styles.errorText, { color: colors.destructive }]}>
                  {state.message}
                </Text>
                <TouchableOpacity
                  onPress={generate}
                  style={[styles.retryBtn, { backgroundColor: colors.primary }]}
                >
                  <Text style={styles.retryBtnText}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <View style={[styles.qrWrap, { borderColor: colors.border }]}>
                  <QRCode
                    value={state.value}
                    size={220}
                    backgroundColor="white"
                    color="#000000"
                  />
                </View>

                {state.mode === "link" ? (
                  <View style={styles.badgeRow}>
                    <View style={[styles.badge, { backgroundColor: colors.secondary }]}>
                      <Text style={[styles.badgeText, { color: colors.primary }]}>
                        🔗 Hosted link
                      </Text>
                    </View>
                    {timeLeft ? (
                      <View style={[styles.badge, { backgroundColor: colors.muted }]}>
                        <Text style={[styles.badgeText, { color: colors.mutedForeground }]}>
                          ⏱ {timeLeft}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                ) : (
                  <View style={styles.badgeRow}>
                    <View style={[styles.badge, { backgroundColor: colors.secondary }]}>
                      <Text style={[styles.badgeText, { color: colors.primary }]}>
                        📦 Embedded data
                      </Text>
                    </View>
                  </View>
                )}

                <Text style={[styles.instructions, { color: colors.mutedForeground }]}>
                  {state.mode === "link"
                    ? "Partner scans this QR with Builder Diary → tap Import → Scan QR. Link expires in 30 min."
                    : "Partner scans this QR with Builder Diary → tap Import → Scan QR to import instantly."}
                </Text>

                {Platform.OS !== "web" && (
                  <TouchableOpacity
                    onPress={handleCopy}
                    style={[styles.copyBtn, { borderColor: colors.border }]}
                  >
                    {copied ? (
                      <Check size={15} color={colors.primary} />
                    ) : (
                      <Copy size={15} color={colors.mutedForeground} />
                    )}
                    <Text style={[styles.copyBtnText, { color: copied ? colors.primary : colors.mutedForeground }]}>
                      {copied ? "Copied!" : "Copy link/data"}
                    </Text>
                  </TouchableOpacity>
                )}
              </>
            )}

            <View style={[styles.divider, { borderColor: colors.border }]} />

            <TouchableOpacity
              onPress={handleShareFile}
              style={[styles.shareFileBtn, { backgroundColor: colors.secondary }]}
            >
              <Share2 size={16} color={colors.primary} />
              <Text style={[styles.shareFileBtnText, { color: colors.primary }]}>
                Share as file instead
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingBottom: 40,
    maxHeight: "90%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { fontSize: 17, fontFamily: "Inter_700Bold" },
  body: { paddingHorizontal: 20, alignItems: "center", gap: 16 },
  projectName: { fontSize: 15, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  placeholder: { height: 240, alignItems: "center", justifyContent: "center", gap: 16, width: "100%" },
  hint: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  qrWrap: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeRow: { flexDirection: "row", gap: 8, flexWrap: "wrap", justifyContent: "center" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  instructions: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 19,
    paddingHorizontal: 8,
  },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: 8,
  },
  copyBtnText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, width: "100%", marginVertical: 4 },
  shareFileBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    width: "100%",
    justifyContent: "center",
  },
  shareFileBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  errorText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  retryBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, marginTop: 8 },
  retryBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
