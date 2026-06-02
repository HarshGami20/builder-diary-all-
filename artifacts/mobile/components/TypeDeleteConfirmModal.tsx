import { TriangleAlert } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import PinPad from "@/components/PinPad";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

interface Props {
  visible: boolean;
  title: string;
  message: string;
  requiredWord?: string;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export default function TypeDeleteConfirmModal({
  visible,
  title,
  message,
  requiredWord = "DELETE",
  onConfirm,
  onCancel,
}: Props) {
  const colors = useColors();
  const { verifyPin, hasPin } = useAuth();
  const [step, setStep] = useState<"type" | "pin">("type");
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (visible) {
      setStep("type");
      setTyped("");
      setError("");
    }
  }, [visible]);

  const matches = typed.trim().toUpperCase() === requiredWord.toUpperCase();

  async function handlePin(pin: string) {
    const ok = await verifyPin(pin);
    if (!ok) {
      setError("Incorrect PIN");
      setTimeout(() => setError(""), 1500);
      return;
    }
    await onConfirm();
  }

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onCancel}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.overlay}
      >
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={[styles.iconWrap, { backgroundColor: "#FFF5F5" }]}>
            <TriangleAlert size={26} color={colors.destructive} />
          </View>
          <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
          <Text style={[styles.message, { color: colors.mutedForeground }]}>
            {step === "type" ? message : "Enter your PIN to confirm."}
          </Text>

          {step === "type" ? (
            <>
              <Text style={[styles.hint, { color: colors.mutedForeground }]}>
                Type <Text style={{ fontFamily: "Inter_700Bold", color: colors.destructive }}>{requiredWord}</Text> to enable the delete button.
              </Text>
              <TextInput
                value={typed}
                onChangeText={setTyped}
                placeholder={requiredWord}
                placeholderTextColor={colors.mutedForeground}
                autoCapitalize="characters"
                autoCorrect={false}
                style={[
                  styles.input,
                  {
                    color: colors.foreground,
                    backgroundColor: colors.input,
                    borderColor: matches ? colors.destructive : colors.border,
                  },
                ]}
              />
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  onPress={onCancel}
                  style={[styles.btn, { backgroundColor: colors.muted }]}
                >
                  <Text style={[styles.btnText, { color: colors.foreground }]}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => { if (matches) { hasPin ? setStep("pin") : onConfirm(); } }}
                  disabled={!matches}
                  style={[
                    styles.btn,
                    { backgroundColor: matches ? colors.destructive : colors.muted },
                  ]}
                >
                  <Text style={[styles.btnText, { color: matches ? "#fff" : colors.mutedForeground }]}>
                    Continue
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <PinPad onComplete={handlePin} error={error} />
              <TouchableOpacity onPress={onCancel} style={styles.cancelLink}>
                <Text style={[styles.cancelLinkText, { color: colors.mutedForeground }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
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
    maxWidth: 380,
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    gap: 14,
  },
  iconWrap: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 18, fontFamily: "Inter_700Bold", textAlign: "center" },
  message: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  hint: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", marginTop: 2 },
  input: {
    width: "100%",
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
    letterSpacing: 2,
  },
  buttonRow: { flexDirection: "row", gap: 10, width: "100%", marginTop: 4 },
  btn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: "center" },
  btnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  cancelLink: { paddingVertical: 8 },
  cancelLinkText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
