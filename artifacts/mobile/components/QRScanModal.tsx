import { QrCode, X } from "lucide-react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
} from "react-native";
import type { ProjectExportPayload } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const API_BASE = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`
  : null;

interface Props {
  visible: boolean;
  onClose: () => void;
  onImport: (payload: ProjectExportPayload) => Promise<void>;
}

type Step = "scan" | "paste" | "loading" | "done";

function isProjectPayload(val: unknown): val is ProjectExportPayload {
  return (
    typeof val === "object" &&
    val !== null &&
    (val as ProjectExportPayload).version === 2 &&
    (val as ProjectExportPayload).type === "project"
  );
}

async function resolveQRValue(raw: string): Promise<ProjectExportPayload> {
  const trimmed = raw.trim();

  if (trimmed.startsWith("{")) {
    const parsed = JSON.parse(trimmed) as unknown;
    if (!isProjectPayload(parsed)) throw new Error("Not a valid project QR code.");
    return parsed;
  }

  const url = trimmed.includes("/api/share/") ? trimmed : null;
  if (!url) throw new Error("Unrecognised QR code format.");

  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 404 || res.status === 410) throw new Error("This QR link has expired. Ask the sender to generate a new one.");
    throw new Error(`Server error ${res.status}`);
  }
  const data = (await res.json()) as { payload: unknown };
  if (!isProjectPayload(data.payload)) throw new Error("Server returned an unexpected format.");
  return data.payload;
}

export default function QRScanModal({ visible, onClose, onImport }: Props) {
  const colors = useColors();
  const [permission, requestPermission] = useCameraPermissions();
  const [step, setStep] = useState<Step>("scan");
  const [pasteText, setPasteText] = useState("");
  const scannedRef = useRef(false);

  function handleClose() {
    setStep("scan");
    setPasteText("");
    scannedRef.current = false;
    onClose();
  }

  async function processRaw(raw: string) {
    if (scannedRef.current) return;
    scannedRef.current = true;
    setStep("loading");
    try {
      const payload = await resolveQRValue(raw);
      await onImport(payload);
      setStep("done");
      setTimeout(() => {
        handleClose();
      }, 1200);
    } catch (e) {
      Alert.alert("Import failed", e instanceof Error ? e.message : "Unknown error");
      scannedRef.current = false;
      setStep("scan");
    }
  }

  async function handlePaste() {
    if (!pasteText.trim()) return;
    await processRaw(pasteText.trim());
  }

  if (Platform.OS === "web") {
    return (
      <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
        <KeyboardAvoidingView behavior="padding" style={styles.overlay}>
          <View style={[styles.sheet, { backgroundColor: colors.card }]}>
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <QrCode size={20} color={colors.primary} />
                <Text style={[styles.title, { color: colors.foreground }]}>Import via QR</Text>
              </View>
              <TouchableOpacity onPress={handleClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <X size={20} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
            <View style={styles.webBody}>
              <Text style={[styles.webHint, { color: colors.mutedForeground }]}>
                Camera scanning is not available on web. Paste the share URL or JSON below:
              </Text>
              <TextInput
                value={pasteText}
                onChangeText={setPasteText}
                placeholder="Paste URL or JSON here…"
                placeholderTextColor={colors.mutedForeground}
                multiline
                style={[styles.pasteInput, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
                autoCorrect={false}
              />
              <TouchableOpacity
                onPress={handlePaste}
                disabled={step === "loading"}
                style={[styles.importBtn, { backgroundColor: colors.primary, opacity: step === "loading" ? 0.6 : 1 }]}
              >
                {step === "loading"
                  ? <ActivityIndicator color="#fff" size="small" />
                  : <Text style={styles.importBtnText}>Import</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <View style={[styles.sheet, { backgroundColor: colors.card }]}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <QrCode size={20} color={colors.primary} />
              <Text style={[styles.title, { color: colors.foreground }]}>Scan QR to Import</Text>
            </View>
            <TouchableOpacity onPress={handleClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <X size={20} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          {step === "done" ? (
            <View style={styles.doneWrap}>
              <Text style={styles.doneText}>✓ Imported!</Text>
            </View>
          ) : step === "loading" ? (
            <View style={styles.doneWrap}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>Importing…</Text>
            </View>
          ) : step === "paste" ? (
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.webBody}>
              <Text style={[styles.webHint, { color: colors.mutedForeground }]}>
                Paste the share URL or JSON data from the sender:
              </Text>
              <TextInput
                value={pasteText}
                onChangeText={setPasteText}
                placeholder="Paste URL or JSON here…"
                placeholderTextColor={colors.mutedForeground}
                multiline
                style={[styles.pasteInput, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
                autoCorrect={false}
                autoFocus
              />
              <TouchableOpacity
                onPress={handlePaste}
                style={[styles.importBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={styles.importBtnText}>Import</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setStep("scan")} style={styles.switchLink}>
                <Text style={[styles.switchText, { color: colors.mutedForeground }]}>← Back to camera</Text>
              </TouchableOpacity>
            </KeyboardAvoidingView>
          ) : !permission ? (
            <View style={styles.doneWrap}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : !permission.granted ? (
            <View style={styles.permWrap}>
              <QrCode size={40} color={colors.mutedForeground} />
              <Text style={[styles.permText, { color: colors.foreground }]}>Camera access needed</Text>
              <Text style={[styles.permSub, { color: colors.mutedForeground }]}>
                Allow camera so you can scan the partner's QR code.
              </Text>
              <TouchableOpacity
                onPress={requestPermission}
                style={[styles.importBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={styles.importBtnText}>Grant Permission</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setStep("paste")} style={styles.switchLink}>
                <Text style={[styles.switchText, { color: colors.mutedForeground }]}>Paste URL instead</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.cameraWrap}>
              <CameraView
                style={styles.camera}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                onBarcodeScanned={({ data }) => processRaw(data)}
              />
              <View style={styles.scanFrame} pointerEvents="none">
                <View style={[styles.corner, styles.tl]} />
                <View style={[styles.corner, styles.tr]} />
                <View style={[styles.corner, styles.bl]} />
                <View style={[styles.corner, styles.br]} />
              </View>
              <Text style={styles.scanHint}>Point at the sender's QR code</Text>
              <TouchableOpacity onPress={() => setStep("paste")} style={styles.pasteInstead}>
                <Text style={styles.pasteInsteadText}>Paste URL instead</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const CORNER = 24;
const BORDER = 3;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingBottom: 40,
    maxHeight: "85%",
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
  doneWrap: { height: 200, alignItems: "center", justifyContent: "center", gap: 12 },
  doneText: { fontSize: 28, color: "#16A34A" },
  loadingText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  cameraWrap: { height: 340, position: "relative", overflow: "hidden", borderRadius: 12, marginHorizontal: 16 },
  camera: { flex: 1 },
  scanFrame: {
    position: "absolute",
    top: 0, left: 0, right: 0, bottom: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  corner: {
    position: "absolute",
    width: CORNER,
    height: CORNER,
    borderColor: "#fff",
  },
  tl: { top: "20%", left: "15%", borderTopWidth: BORDER, borderLeftWidth: BORDER },
  tr: { top: "20%", right: "15%", borderTopWidth: BORDER, borderRightWidth: BORDER },
  bl: { bottom: "20%", left: "15%", borderBottomWidth: BORDER, borderLeftWidth: BORDER },
  br: { bottom: "20%", right: "15%", borderBottomWidth: BORDER, borderRightWidth: BORDER },
  scanHint: {
    position: "absolute",
    bottom: 8,
    left: 0,
    right: 0,
    textAlign: "center",
    color: "#fff",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    backgroundColor: "rgba(0,0,0,0.4)",
    paddingVertical: 4,
  },
  pasteInstead: { position: "absolute", top: 8, right: 8, padding: 6, backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 8 },
  pasteInsteadText: { color: "#fff", fontSize: 12, fontFamily: "Inter_500Medium" },
  permWrap: { padding: 24, alignItems: "center", gap: 12 },
  permText: { fontSize: 17, fontFamily: "Inter_700Bold", textAlign: "center" },
  permSub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  webBody: { padding: 20, gap: 12 },
  webHint: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 },
  pasteInput: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    minHeight: 80,
    textAlignVertical: "top",
  },
  importBtn: { paddingVertical: 12, borderRadius: 10, alignItems: "center" },
  importBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  switchLink: { paddingVertical: 8, alignItems: "center" },
  switchText: { fontSize: 13, fontFamily: "Inter_400Regular" },
});
