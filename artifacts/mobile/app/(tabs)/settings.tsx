import {
  ArrowLeft,
  ChevronRight,
  Clock,
  Download,
  Lock,
  LogOut,
  Upload,
  X,
} from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import PinPad from "@/components/PinPad";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import { exportBackup, pickAndReadBackup } from "@/utils/backup";

type PinStep = "idle" | "current" | "new" | "confirm";

export default function Settings() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { logout, verifyPin, resetPin } = useAuth();
  const { exportData, importData } = useApp();
  const [pinStep, setPinStep] = useState<PinStep>("idle");
  const [newPinTemp, setNewPinTemp] = useState("");
  const [pinError, setPinError] = useState("");
  const [busy, setBusy] = useState<"export" | "import" | null>(null);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  async function handleCurrentPin(pin: string) {
    const ok = await verifyPin(pin);
    if (!ok) {
      setPinError("Current PIN is incorrect");
      setTimeout(() => { setPinError(""); setPinStep("idle"); }, 2000);
    } else {
      setPinStep("new");
      setPinError("");
    }
  }

  function handleNewPin(pin: string) {
    setNewPinTemp(pin);
    setPinStep("confirm");
  }

  async function handleConfirmPin(pin: string) {
    if (pin !== newPinTemp) {
      setPinError("PINs don't match. Re-enter new PIN.");
      setNewPinTemp("");
      setPinStep("new");
      setTimeout(() => setPinError(""), 2500);
      return;
    }
    await resetPin(pin);
    setNewPinTemp("");
    setPinStep("idle");
    setPinError("");
    Alert.alert("Success", "PIN updated successfully.");
  }

  function handleLogout() {
    Alert.alert("Lock App", "Lock the app and return to PIN screen?", [
      { text: "Cancel", style: "cancel" },
      { text: "Lock", onPress: () => { logout(); router.replace("/pin-login"); } },
    ]);
  }

  async function handleExport() {
    if (busy) return;
    setBusy("export");
    try {
      const payload = await exportData();
      await exportBackup(payload);
      if (Platform.OS === "web") {
        Alert.alert("Backup downloaded", "Check your browser downloads folder.");
      }
    } catch (e) {
      Alert.alert("Export failed", e instanceof Error ? e.message : "Unknown error");
    } finally {
      setBusy(null);
    }
  }

  function handleImport() {
    if (busy) return;
    Alert.alert(
      "Import Backup",
      "Choose how to apply the backup file.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Merge (add only)", onPress: () => runImport("merge") },
        { text: "Replace All", style: "destructive", onPress: () => runImport("replace") },
      ]
    );
  }

  async function runImport(mode: "replace" | "merge") {
    setBusy("import");
    try {
      const payload = await pickAndReadBackup();
      if (!payload) {
        setBusy(null);
        return;
      }
      await importData(payload, mode);
      Alert.alert(
        "Import complete",
        `Loaded ${payload.projects.length} projects, ${payload.units.length} units, ${payload.payments.length} payments.`
      );
    } catch (e) {
      Alert.alert("Import failed", e instanceof Error ? e.message : "Unknown error");
    } finally {
      setBusy(null);
    }
  }

  if (pinStep !== "idle") {
    const titles: Record<Exclude<PinStep, "idle">, string> = {
      current: "Enter Current PIN",
      new: "Enter New PIN",
      confirm: "Confirm New PIN",
    };
    const handlers: Record<Exclude<PinStep, "idle">, (pin: string) => void> = {
      current: handleCurrentPin,
      new: handleNewPin,
      confirm: handleConfirmPin,
    };

    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad + 40, paddingBottom: insets.bottom + 20 }]}>
        <View style={styles.pinHeader}>
          <TouchableOpacity onPress={() => { setPinStep("idle"); setPinError(""); setNewPinTemp(""); }} style={styles.cancelPinBtn}>
            <X size={22} color={colors.mutedForeground} />
          </TouchableOpacity>
          <Text style={[styles.pinTitle, { color: colors.foreground }]}>{titles[pinStep]}</Text>
        </View>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <PinPad onComplete={handlers[pinStep]} error={pinError} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Settings</Text>
          <View style={{ width: 36 }} />
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 24 + (Platform.OS === "web" ? 34 : 0) }]}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>SECURITY</Text>
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingRow
            Icon={Lock}
            label="Change PIN"
            onPress={() => setPinStep("current")}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingRow
            Icon={LogOut}
            label="Lock App"
            onPress={handleLogout}
            colors={colors}
            danger
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>DATA</Text>
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingRow
            Icon={Download}
            label={busy === "export" ? "Exporting..." : "Export Database"}
            onPress={handleExport}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingRow
            Icon={Upload}
            label={busy === "import" ? "Importing..." : "Import Database"}
            onPress={handleImport}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingRow
            Icon={Clock}
            label="Activity Log"
            onPress={() => router.push("/activity-log")}
            colors={colors}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>APP INFO</Text>
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Version</Text>
            <Text style={[styles.infoValue, { color: colors.foreground }]}>1.0.0</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Storage</Text>
            <Text style={[styles.infoValue, { color: colors.foreground }]}>Local only</Text>
          </View>
        </View>

        <Text style={[styles.note, { color: colors.mutedForeground }]}>
          All data is stored locally on this device. No data is sent to any server.
        </Text>
      </ScrollView>
    </View>
  );
}

function SettingRow({
  Icon,
  label,
  onPress,
  colors,
  danger,
}: {
  Icon: LucideIcon;
  label: string;
  onPress: () => void;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.settingRow} activeOpacity={0.7}>
      <View style={[styles.settingIcon, { backgroundColor: danger ? "#FFF5F5" : colors.secondary }]}>
        <Icon size={18} color={danger ? colors.destructive : colors.primary} />
      </View>
      <Text style={[styles.settingLabel, { color: danger ? colors.destructive : colors.foreground }]}>{label}</Text>
      <ChevronRight size={18} color={colors.mutedForeground} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, fontSize: 17, fontFamily: "Inter_600SemiBold" },
  scroll: { padding: 20, gap: 8 },
  sectionTitle: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.8, marginTop: 16, marginBottom: 6 },
  section: { borderRadius: 12, borderWidth: 1, overflow: "hidden" },
  divider: { height: 1, marginLeft: 56 },
  settingRow: { flexDirection: "row", alignItems: "center", padding: 14, gap: 12 },
  settingIcon: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  settingLabel: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium" },
  infoRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14 },
  infoLabel: { fontSize: 15, fontFamily: "Inter_400Regular" },
  infoValue: { fontSize: 15, fontFamily: "Inter_500Medium" },
  note: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 18, marginTop: 24 },
  pinHeader: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20 },
  cancelPinBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  pinTitle: { fontSize: 20, fontFamily: "Inter_600SemiBold" },
});
