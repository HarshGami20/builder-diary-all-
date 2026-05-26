import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import PinPad from "@/components/PinPad";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useColors } from "@/hooks/useColors";

export default function PinLogin() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [error, setError] = useState("");

  async function handlePin(pin: string) {
    const ok = await login(pin);
    if (ok) {
      router.replace("/home");
    } else {
      setError("Incorrect PIN. Try again.");
      setTimeout(() => setError(""), 2000);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 60, paddingBottom: insets.bottom + 20 }]}>
      <View style={styles.top}>
        <Image source={require("../../assets/images/logo.png")} style={styles.logo} />
        <Text style={[styles.heading, { color: colors.foreground }]}>{t("welcomeBack")}</Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>{t("enterPinToContinue")}</Text>
      </View>
      <PinPad onComplete={handlePin} error={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", gap: 48 },
  top: { alignItems: "center", gap: 12 },
  logo: { width: 70, height: 70, borderRadius: 16, overflow: "hidden" },
  heading: { fontSize: 26, fontFamily: "Inter_700Bold", textAlign: "center" },
  sub: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center" },
});
