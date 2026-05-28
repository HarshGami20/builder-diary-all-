import { Delete } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";

interface PinPadProps {
  length?: number;
  onComplete: (pin: string) => void;
  error?: string;
  onReset?: () => void;
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];

export default function PinPad({ length = 4, onComplete, error, onReset }: PinPadProps) {
  const colors = useColors();
  const [pin, setPin] = useState("");

  function handleKey(key: string) {
    if (key === "del") {
      setPin((prev) => prev.slice(0, -1));
      if (Platform.OS !== "web") Haptics.selectionAsync();
      return;
    }
    if (key === "") return;
    const next = pin + key;
    setPin(next);
    if (Platform.OS !== "web") Haptics.selectionAsync();
    if (next.length === length) {
      setTimeout(() => {
        onComplete(next);
        setPin("");
      }, 80);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.dots}>
        {Array.from({ length }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor: i < pin.length ? colors.primary : "transparent",
                borderColor: error ? colors.destructive : i < pin.length ? colors.primary : colors.border,
              },
            ]}
          />
        ))}
      </View>

      {error ? (
        <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text>
      ) : null}

      <View style={styles.grid}>
        {KEYS.map((key, idx) =>
          key === "" ? (
            <View key={idx} style={styles.keyPlaceholder} />
          ) : (
            <TouchableOpacity
              key={idx}
              style={[styles.key, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => handleKey(key)}
              activeOpacity={0.7}
            >
              {key === "del" ? (
                <Delete size={22} color={colors.primary} />
              ) : (
                <Text style={[styles.keyText, { color: colors.foreground }]}>{key}</Text>
              )}
            </TouchableOpacity>
          )
        )}
      </View>

      {onReset ? (
        <TouchableOpacity onPress={onReset} style={styles.resetBtn}>
          <Text style={[styles.resetText, { color: colors.mutedForeground }]}>Forgot PIN?</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", gap: 28 },
  dots: { flexDirection: "row", gap: 16 },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
  },
  error: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: -12 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: 264,
    gap: 12,
  },
  key: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  keyText: {
    fontSize: 26,
    fontFamily: "Inter_500Medium",
  },
  keyPlaceholder: { width: 80, height: 80 },
  resetBtn: { paddingVertical: 8 },
  resetText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
