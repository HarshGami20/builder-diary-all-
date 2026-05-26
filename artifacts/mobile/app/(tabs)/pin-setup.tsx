import { useRouter } from "expo-router";
import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import PinPad from "@/components/PinPad";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

export default function PinSetup() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { setupPin } = useAuth();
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
        <View style={[styles.logo, { backgroundColor: colors.primary }]}>
          <Text style={[styles.logoText, { color: colors.primaryForeground }]}>RE</Text>
        </View>
        <Text style={[styles.heading, { color: colors.foreground }]}>
          {step === "create" ? "Create PIN" : "Confirm PIN"}
        </Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>
          {step === "create"
            ? "Set a 4-digit PIN to secure your data"
            : "Enter the same PIN again to confirm"}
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
  logo: { width: 72, height: 72, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  logoText: { fontSize: 28, fontFamily: "Inter_700Bold" },
  heading: { fontSize: 26, fontFamily: "Inter_700Bold", textAlign: "center" },
  sub: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 32 },
});
