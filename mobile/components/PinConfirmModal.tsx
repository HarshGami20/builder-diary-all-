import { TriangleAlert } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import PinPad from "@/components/PinPad";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useColors } from "@/hooks/useColors";

interface Props {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export default function PinConfirmModal({
  visible,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}: Props) {
  const colors = useColors();
  const { t } = useLanguage();
  const { verifyPin, hasPin } = useAuth();
  const [step, setStep] = useState<"confirm" | "pin">("confirm");
  const [error, setError] = useState("");

  useEffect(() => {
    if (visible) {
      setStep("confirm");
      setError("");
    }
  }, [visible]);

  async function handlePin(pin: string) {
    const ok = await verifyPin(pin);
    if (!ok) {
      setError(t("incorrectPin"));
      setTimeout(() => setError(""), 1500);
      return;
    }
    await onConfirm();
  }

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={[styles.iconWrap, { backgroundColor: "#FFF5F5" }]}>
            <TriangleAlert size={26} color={colors.destructive} />
          </View>
          <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
          <Text style={[styles.message, { color: colors.mutedForeground }]}>
            {step === "confirm" ? message : t("enterPinToConfirm")}
          </Text>

          {step === "confirm" ? (
            <View style={styles.buttonRow}>
              <TouchableOpacity
                onPress={onCancel}
                style={[styles.btn, { backgroundColor: colors.muted }]}
              >
                <Text style={[styles.btnText, { color: colors.foreground }]}>{t("cancel")}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => hasPin ? setStep("pin") : onConfirm()}
                style={[styles.btn, { backgroundColor: colors.destructive }]}
              >
                <Text style={[styles.btnText, { color: "#fff" }]}>{confirmLabel ?? t("delete")}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <PinPad onComplete={handlePin} error={error} />
              <TouchableOpacity onPress={onCancel} style={styles.cancelLink}>
                <Text style={[styles.cancelLinkText, { color: colors.mutedForeground }]}>
                  {t("cancel")}
                </Text>
              </TouchableOpacity>
            </>
          )}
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
  card: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    gap: 14,
  },
  iconWrap: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 18, fontFamily: "Inter_700Bold", textAlign: "center" },
  message: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  buttonRow: { flexDirection: "row", gap: 10, width: "100%", marginTop: 8 },
  btn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: "center" },
  btnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  cancelLink: { paddingVertical: 8 },
  cancelLinkText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
