import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import PinPad from "@/components/PinPad";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useColors } from "@/hooks/useColors";

export default function PinSetup() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { setupPin } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [step, setStep] = useState<"create" | "confirm">("create");
  const [firstPin, setFirstPin] = useState("");
  const [error, setError] = useState("");

  async function handleFirst(pin: string) {
    setFirstPin(pin);
    setStep("confirm");
    setError("");
  }

  async function handleConfirm(pin: string) {
    if (pin !== firstPin) {
      setError("PINs do not match. Try again.");
      setStep("create");
      setFirstPin("");
      return;
    }
    await setupPin(pin);
    router.replace("/home");
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 60, paddingBottom: insets.bottom + 20 }]}>
      <View style={styles.top}>
        <Image source={require("../../assets/images/logo.png")} style={styles.logo} />
        <Text style={[styles.heading, { color: colors.foreground }]}>
          {step === "create" ? t("createPin") : t("confirmPin")}
        </Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>
          {step === "create" ? t("setPinDesc") : t("confirmPinDesc")}
        </Text>
      </View>
      <PinPad
        onComplete={step === "create" ? handleFirst : handleConfirm}
        error={error}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", gap: 48 },
  top: { alignItems: "center", gap: 12 },
  logo: { width: 70, height: 70, borderRadius: 16, overflow: "hidden" },
  heading: { fontSize: 26, fontFamily: "Inter_700Bold", textAlign: "center" },
  sub: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 32 },
});
