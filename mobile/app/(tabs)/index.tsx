import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "@/context/AuthContext";
import { useSession } from "@/context/SessionContext";
import { useColors } from "@/hooks/useColors";

export default function AuthGate() {
  const { isAuthenticated, hasPin } = useAuth();
  const { isLoggedIn, loading: sessionLoading } = useSession();
  const router = useRouter();
  const colors = useColors();

  useEffect(() => {
    if (sessionLoading || hasPin === null) return;

    if (!isLoggedIn) {
      router.replace("/login");
      return;
    }

    if (isAuthenticated) {
      router.replace("/home");
    } else if (hasPin) {
      router.replace("/pin-login");
    } else {
      router.replace("/home");
    }
  }, [hasPin, isAuthenticated, isLoggedIn, sessionLoading]);

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}
