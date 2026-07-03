import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import PinPad from "@/components/PinPad";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useLicense } from "@/context/LicenseContext";
import { useColors } from "@/hooks/useColors";

type ForgotStep = "form" | "newPin";

export default function PinLogin() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login, resetPin } = useAuth();
  const { t } = useLanguage();
  const { isLicensed, activateLicense, activating } = useLicense();
  const router = useRouter();
  const [error, setError] = useState("");

  const [showForgot, setShowForgot] = useState(false);
  const [forgotStep, setForgotStep] = useState<ForgotStep>("form");
  const [forgotKey, setForgotKey] = useState("");
  const [forgotPhone, setForgotPhone] = useState("");
  const [forgotError, setForgotError] = useState("");

  async function handlePin(pin: string) {
    const ok = await login(pin);
    if (ok) {
      router.replace("/home");
    } else {
      setError("Incorrect PIN. Try again.");
      setTimeout(() => setError(""), 2000);
    }
  }

  function openForgot() {
    setForgotKey("");
    setForgotPhone("");
    setForgotError("");
    setForgotStep("form");
    setShowForgot(true);
  }

  function closeForgot() {
    setShowForgot(false);
  }

  async function handleForgotSubmit() {
    if (!forgotKey.trim() || !forgotPhone.trim()) {
      setForgotError("Please enter both fields.");
      return;
    }
    setForgotError("");
    const result = await activateLicense(forgotKey.trim(), forgotPhone.trim());
    if (result.success) {
      setForgotStep("newPin");
    } else {
      setForgotError(result.message);
    }
  }

  async function handleNewPin(pin: string) {
    await resetPin(pin);
    setShowForgot(false);
    router.replace("/home");
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 60, paddingBottom: insets.bottom + 20 }]}>
      <View style={styles.top}>
        <Image source={require("../../assets/images/logo.png")} style={styles.logo} />
        <Text style={[styles.heading, { color: colors.foreground }]}>{t("welcomeBack")}</Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>{t("enterPinToContinue")}</Text>
      </View>
      <PinPad onComplete={handlePin} error={error} onReset={openForgot} />

      <Modal
        visible={showForgot}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={closeForgot}
      >
        <KeyboardAvoidingView
          style={{ flex: 1, backgroundColor: colors.background }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={[styles.modalHeader, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
            <TouchableOpacity onPress={closeForgot} style={styles.cancelBtn}>
              <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Reset PIN</Text>
            <View style={{ width: 64 }} />
          </View>

          {forgotStep === "form" ? (
            isLicensed ? (
              <ScrollView contentContainerStyle={styles.modalBody} keyboardShouldPersistTaps="handled">
                <Text style={[styles.modalDesc, { color: colors.mutedForeground }]}>
                  Enter your license key and registered phone number to verify your identity and set a new PIN.
                </Text>

                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>License Key</Text>
                <TextInput
                  style={[styles.fieldInput, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
                  value={forgotKey}
                  onChangeText={(v) => setForgotKey(v.toUpperCase())}
                  placeholder="e.g. L5SZ4XIQ8GR0"
                  placeholderTextColor={colors.mutedForeground}
                  autoCapitalize="characters"
                  autoCorrect={false}
                />

                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Phone Number</Text>
                <TextInput
                  style={[styles.fieldInput, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
                  value={forgotPhone}
                  onChangeText={setForgotPhone}
                  placeholder="e.g. 9876543210"
                  placeholderTextColor={colors.mutedForeground}
                  keyboardType="phone-pad"
                  autoCorrect={false}
                />

                {forgotError ? (
                  <Text style={[styles.errorText, { color: colors.destructive }]}>{forgotError}</Text>
                ) : null}

                <TouchableOpacity
                  style={[styles.submitBtn, { backgroundColor: colors.primary, opacity: activating ? 0.7 : 1 }]}
                  onPress={handleForgotSubmit}
                  disabled={activating}
                  activeOpacity={0.8}
                >
                  {activating ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={styles.submitBtnText}>Verify & Continue</Text>
                  )}
                </TouchableOpacity>
              </ScrollView>
            ) : (
              <View style={styles.modalBody}>
                <Text style={[styles.modalDesc, { color: colors.mutedForeground }]}>
                  PIN reset requires a valid license. Please contact support to recover access to your account.
                </Text>
                <TouchableOpacity
                  style={[styles.submitBtn, { backgroundColor: colors.primary }]}
                  onPress={closeForgot}
                  activeOpacity={0.8}
                >
                  <Text style={styles.submitBtnText}>Close</Text>
                </TouchableOpacity>
              </View>
            )
          ) : (
            <View style={[styles.modalBody, { alignItems: "center", justifyContent: "center", flex: 1 }]}>
              <Text style={[styles.modalDesc, { color: colors.mutedForeground }]}>
                Enter a new 4-digit PIN for your app.
              </Text>
              <PinPad onComplete={handleNewPin} />
            </View>
          )}
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", gap: 48 },
  top: { alignItems: "center", gap: 12 },
  logo: { width: 70, height: 70, borderRadius: 16, overflow: "hidden" },
  heading: { fontSize: 26, fontFamily: "Inter_700Bold", textAlign: "center" },
  sub: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center" },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  cancelBtn: { width: 64, alignItems: "flex-start", justifyContent: "center" },
  cancelText: { fontSize: 16, fontFamily: "Inter_400Regular" },
  modalTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  modalBody: { padding: 24 },
  modalDesc: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20, marginBottom: 28 },
  fieldLabel: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 8 },
  fieldInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    marginBottom: 20,
  },
  errorText: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 16, textAlign: "center" },
  submitBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  submitBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
});
