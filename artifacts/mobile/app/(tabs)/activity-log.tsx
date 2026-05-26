import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import EmptyState from "@/components/EmptyState";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import type { ActivityAction, ActivityEntity, ActivityLog } from "@/types";

const ACTION_META: Record<ActivityAction, { icon: keyof typeof import("@expo/vector-icons").Feather.glyphMap; bg: string; fg: string }> = {
  create: { icon: "plus-circle", bg: "#DCFCE7", fg: "#15803D" },
  update: { icon: "edit-3", bg: "#FEF3C7", fg: "#A16207" },
  delete: { icon: "trash-2", bg: "#FEE2E2", fg: "#B91C1C" },
};

const ENTITY_LABEL: Record<ActivityEntity, string> = {
  project: "Project",
  unit: "Unit",
  payment: "Payment",
  expense: "Expense",
  investor: "Investor",
  settings: "Settings",
};

function formatTime(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function ActivityLogScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { activity, clearActivity } = useApp();

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  function handleClear() {
    if (activity.length === 0) return;
    Alert.alert(
      "Clear Activity Log",
      `Remove all ${activity.length} log entries? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Clear", style: "destructive", onPress: () => clearActivity() },
      ]
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
            <Feather name="arrow-left" size={22} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Activity Log</Text>
          <TouchableOpacity onPress={handleClear} style={styles.iconBtn} disabled={activity.length === 0}>
            <Feather
              name="trash-2"
              size={20}
              color={activity.length === 0 ? colors.muted : colors.destructive}
            />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={activity}
        keyExtractor={(a) => a.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 24 + (Platform.OS === "web" ? 34 : 0) },
        ]}
        renderItem={({ item }) => <Row item={item} colors={colors} />}
        ListEmptyComponent={
          <View style={{ marginTop: 64 }}>
            <EmptyState icon="clock" title="No activity yet" subtitle="Actions you take will be recorded here" />
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

function Row({ item, colors }: { item: ActivityLog; colors: ReturnType<typeof import("@/hooks/useColors").useColors> }) {
  const meta = ACTION_META[item.action];
  return (
    <View style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.icon, { backgroundColor: meta.bg }]}>
        <Feather name={meta.icon} size={16} color={meta.fg} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.desc, { color: colors.foreground }]} numberOfLines={2}>
          {item.description}
        </Text>
        <Text style={[styles.meta, { color: colors.mutedForeground }]}>
          {ENTITY_LABEL[item.entity]} · {formatTime(item.timestamp)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  iconBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  list: { padding: 16, gap: 8 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  icon: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  desc: { fontSize: 14, fontFamily: "Inter_500Medium" },
  meta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
});
