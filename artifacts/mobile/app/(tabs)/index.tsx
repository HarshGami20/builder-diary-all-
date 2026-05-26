import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

export default function AuthGate() {
  const { isAuthenticated, hasPin } = useAuth();
  const router = useRouter();
  const colors = useColors();

  useEffect(() => {
    if (hasPin === null) return;
    if (!hasPin) {
      router.replace("/pin-setup");
    } else if (!isAuthenticated) {
      router.replace("/pin-login");
    } else {
      router.replace("/home");
    }
  }, [hasPin, isAuthenticated]);

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}
