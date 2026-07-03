import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  FileInput,
  Globe,
  Info,
  KeyRound,
  Lock,
  LogOut,
  Phone,
  ShieldCheck,
  Star,
  Upload,
  X,
} from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import PinPad from "@/components/PinPad";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useLicense } from "@/context/LicenseContext";
import { useSession } from "@/context/SessionContext";
import { useSync } from "@/context/SyncContext";
import { useColors } from "@/hooks/useColors";
import type { Language } from "@/i18n/translations";
import { exportBackup, pickAndReadBackup, pickAndReadProjectBackup } from "@/utils/backup";

type PinStep = "idle" | "current" | "new" | "confirm" | "disable";

export default function Settings() {
  const colors = useColors();
  const { language, setLanguage, t } = useLanguage();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { logout, verifyPin, resetPin, disablePin, hasPin } = useAuth();
  const { exportData, importData, importProject } = useApp();
  const { isLicensed, licenseData, activating, freeLimits, activateLicense } = useLicense();
  const { user, logout: sessionLogout } = useSession();
  const { syncing, lastSyncedAt, syncNow, pendingShares, acceptShare } = useSync();
  const [pinStep, setPinStep] = useState<PinStep>("idle");
  const [newPinTemp, setNewPinTemp] = useState("");
  const [pinError, setPinError] = useState("");
  const [busy, setBusy] = useState<"export" | "import" | "importProject" | null>(null);

  const [showLicenseModal, setShowLicenseModal] = useState(false);
  const [licenseKeyInput, setLicenseKeyInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [showLangPicker, setShowLangPicker] = useState(false);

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

  async function handleDisablePin(pin: string) {
    const ok = await verifyPin(pin);
    if (!ok) {
      setPinError("Incorrect PIN");
      setTimeout(() => { setPinError(""); setPinStep("idle"); }, 2000);
    } else {
      await disablePin();
      setPinStep("idle");
      setPinError("");
      Alert.alert("PIN Disabled", "PIN protection has been turned off.");
    }
  }

  function handlePinToggle(value: boolean) {
    if (value) {
      setPinStep("new");
    } else {
      setPinStep("disable");
    }
  }

  function handleLogout() {
    Alert.alert(t("lockApp"), t("lockAppMessage"), [
      { text: t("cancel"), style: "cancel" },
      { text: t("lockApp"), onPress: () => { logout(); router.replace("/pin-login"); } },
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

  async function handleImportProject() {
    if (busy) return;
    setBusy("importProject");
    try {
      const payload = await pickAndReadProjectBackup();
      if (!payload) {
        setBusy(null);
        return;
      }
      const result = await importProject(payload);
      const a = t("added");
      const u = t("updated");
      const lines = [
        `"${payload.project.name}"`,
        `${t("units")}: ${result.units.added} ${a}, ${result.units.updated} ${u}`,
        `${t("payments")}: ${result.payments.added} ${a}, ${result.payments.updated} ${u}`,
        `${t("expenses")}: ${result.expenses.added} ${a}, ${result.expenses.updated} ${u}`,
        `${t("investors")}: ${result.investors.added} ${a}, ${result.investors.updated} ${u}`,
      ];
      Alert.alert(t("importProjectSuccess"), lines.join("\n"));
    } catch (e) {
      Alert.alert("Import failed", e instanceof Error ? e.message : "Unknown error");
    } finally {
      setBusy(null);
    }
  }

  async function handleActivateLicense() {
    if (!licenseKeyInput.trim() || !phoneInput.trim()) {
      Alert.alert("Missing fields", "Please enter both the license key and your phone number.");
      return;
    }
    const result = await activateLicense(licenseKeyInput, phoneInput);
    if (result.success) {
      setShowLicenseModal(false);
      setLicenseKeyInput("");
      setPhoneInput("");
      Alert.alert("Activated!", result.message);
    } else {
      Alert.alert("Activation Failed", result.message);
    }
  }

  if (pinStep !== "idle") {
    const titles: Record<Exclude<PinStep, "idle">, string> = {
      current: t("enterCurrentPin"),
      new: t("enterNewPin"),
      confirm: t("confirmNewPin"),
      disable: "Enter Current PIN",
    };
    const handlers: Record<Exclude<PinStep, "idle">, (pin: string) => void> = {
      current: handleCurrentPin,
      new: handleNewPin,
      confirm: handleConfirmPin,
      disable: handleDisablePin,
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
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t("settingsTitle")}</Text>
          <View style={{ width: 36 }} />
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 24 + (Platform.OS === "web" ? 34 : 0) }]}>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>{t("account")}</Text>
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {user ? (
            <View style={styles.licenseRow}>
              <View style={[styles.settingIcon, { backgroundColor: colors.primary + "15" }]}>
                <Phone size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.freeTitle, { color: colors.foreground }]}>{t("loggedInAs")}</Text>
                <Text style={[styles.licenseDetail, { color: colors.mutedForeground }]}>{user.phone}</Text>
              </View>
            </View>
          ) : null}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingRow
            Icon={Clock}
            label={syncing ? t("syncing") : lastSyncedAt ? `${t("lastSynced")}: ${new Date(lastSyncedAt).toLocaleString()}` : t("cloudSync")}
            onPress={() => void syncNow()}
            colors={colors}
          />
          {pendingShares.length > 0 ? (
            <>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <Text style={[styles.freeTitle, { color: colors.foreground, paddingHorizontal: 16, paddingTop: 8 }]}>
                {t("pendingShares")}
              </Text>
              {pendingShares.map((share) => (
                <TouchableOpacity
                  key={share.id}
                  style={styles.pendingRow}
                  onPress={() => void acceptShare(share.id)}
                >
                  <Text style={{ color: colors.foreground, flex: 1, fontFamily: "Inter_500Medium" }}>
                    {share.projectName}
                  </Text>
                  <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold" }}>{t("acceptInvite")}</Text>
                </TouchableOpacity>
              ))}
            </>
          ) : null}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingRow
            Icon={LogOut}
            label={t("logout")}
            onPress={() => {
              Alert.alert(t("logout"), "You will need to sign in again.", [
                { text: t("cancel"), style: "cancel" },
                {
                  text: t("logout"),
                  style: "destructive",
                  onPress: () => {
                    void sessionLogout().then(() => router.replace("/login"));
                  },
                },
              ]);
            }}
            colors={colors}
            danger
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>{t("licenseSection")}</Text>
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {isLicensed && licenseData ? (
            <View style={styles.licenseRow}>
              <View style={[styles.settingIcon, { backgroundColor: "#F0FFF4" }]}>
                <ShieldCheck size={18} color="#16A34A" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.licensedLabel, { color: "#16A34A" }]}>{t("licensedAllLimitsRemoved")}</Text>
                <Text style={[styles.licenseDetail, { color: colors.mutedForeground }]}>
                  Key: {licenseData.licenseKey}
                </Text>
                <Text style={[styles.licenseDetail, { color: colors.mutedForeground }]}>
                  Phone: {licenseData.phoneNo}
                </Text>
              </View>
            </View>
          ) : (
            <>
              <View style={styles.freeRow}>
                <Text style={[styles.freeTitle, { color: colors.foreground }]}>{t("freeVersionLimits")}</Text>
                <Text style={[styles.freeDetail, { color: colors.mutedForeground }]}>
                  {freeLimits.projects} project · {freeLimits.units} units · {freeLimits.expenses} expenses · {freeLimits.investors} investors
                </Text>
              </View>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <SettingRow
                Icon={KeyRound}
                label={t("activateLicenseKey")}
                onPress={() => setShowLicenseModal(true)}
                colors={colors}
              />
            </>
          )}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>{t("securitySection")}</Text>
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.settingRow}>
            <View style={[styles.settingIcon, { backgroundColor: colors.secondary }]}>
              <ShieldCheck size={18} color={colors.primary} />
            </View>
            <Text style={[styles.settingLabel, { color: colors.foreground }]}>PIN Protection</Text>
            <Switch
              value={!!hasPin}
              onValueChange={handlePinToggle}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
          {hasPin && (
            <>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <SettingRow
                Icon={Lock}
                label={t("changePin")}
                onPress={() => setPinStep("current")}
                colors={colors}
              />
            </>
          )}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingRow
            Icon={LogOut}
            label={t("lockApp")}
            onPress={handleLogout}
            colors={colors}
            danger
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>{t("dataSection")}</Text>
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingRow
            Icon={Download}
            label={busy === "export" ? t("exporting") : t("exportDatabase")}
            onPress={handleExport}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingRow
            Icon={Upload}
            label={busy === "import" ? t("importing") : t("importDatabase")}
            onPress={handleImport}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingRow
            Icon={FileInput}
            label={busy === "importProject" ? t("importingProject") : t("importProject")}
            onPress={handleImportProject}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingRow
            Icon={Clock}
            label={t("activityLog")}
            onPress={() => router.push("/activity-log")}
            colors={colors}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>{t("languageSection")}</Text>
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity
            onPress={() => setShowLangPicker(!showLangPicker)}
            style={styles.settingRow}
            activeOpacity={0.7}
          >
            <View style={[styles.settingIcon, { backgroundColor: colors.secondary }]}>
              <Globe size={18} color={colors.primary} />
            </View>
            <Text style={[styles.settingLabel, { color: colors.foreground, flex: 1 }]}>
              {language === "en" ? t("english") : language === "hi" ? t("hindi") : t("gujarati")}
            </Text>
            <ChevronDown
              size={18}
              color={colors.mutedForeground}
              style={showLangPicker ? { transform: [{ rotate: "180deg" }] } : undefined}
            />
          </TouchableOpacity>
          {showLangPicker && (
            <>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              {(["en", "hi", "gu"] as Language[]).map((lang, idx, arr) => (
                <React.Fragment key={lang}>
                  <TouchableOpacity
                    onPress={() => { setLanguage(lang); setShowLangPicker(false); }}
                    style={[styles.settingRow, { backgroundColor: language === lang ? colors.secondary : "transparent" }]}
                    activeOpacity={0.7}
                  >
                    <View style={{ width: 32, marginLeft: 8 }} />
                    <Text style={[styles.settingLabel, { color: language === lang ? colors.primary : colors.foreground, flex: 1 }]}>
                      {lang === "en" ? t("english") : lang === "hi" ? t("hindi") : t("gujarati")}
                    </Text>
                    {language === lang && <Check size={16} color={colors.primary} />}
                  </TouchableOpacity>
                  {idx < arr.length - 1 && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
                </React.Fragment>
              ))}
            </>
          )}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>{t("appInfoSection")}</Text>
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingRow
            Icon={Info}
            label={t("infoPage")}
            onPress={() => router.push("/info")}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{t("versionLabel")}</Text>
            <Text style={[styles.infoValue, { color: colors.foreground }]}>1.0.0</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{t("storageLabel")}</Text>
            <Text style={[styles.infoValue, { color: colors.foreground }]}>{t("localOnly")}</Text>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={showLicenseModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowLicenseModal(false)}
      >
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
            <TouchableOpacity onPress={() => { setShowLicenseModal(false); setLicenseKeyInput(""); setPhoneInput(""); }} style={styles.cancelPinBtn}>
              <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>{t("cancel")}</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>{t("activateLicense")}</Text>
            <View style={{ width: 64 }} />
          </View>

          <ScrollView contentContainerStyle={styles.modalBody} keyboardShouldPersistTaps="handled">

            {/* Pricing banner */}
            <View style={styles.pricingCard}>
              <View style={styles.pricingTop}>
                <View style={styles.pricingBadge}>
                  <Star size={12} color="#1E3A5F" fill="#1E3A5F" />
                  <Text style={styles.pricingBadgeText}>PRO LICENSE</Text>
                </View>
                <View style={styles.pricingAmountRow}>
                  <Text style={styles.pricingCurrency}>₹</Text>
                  <Text style={styles.pricingAmount}>2,000</Text>
                </View>
                <Text style={styles.pricingSubtitle}>Lifetime · One-time payment</Text>
                <View style={styles.pricingDivider} />
                <View style={styles.pricingFeatures}>
                  {["Unlimited projects", "Unlimited units & expenses", "Unlimited investors", "All future updates"].map((f) => (
                    <View key={f} style={styles.pricingFeatureRow}>
                      <Check size={14} color="#C9A84C" strokeWidth={3} />
                      <Text style={styles.pricingFeatureText}>{f}</Text>
                    </View>
                  ))}
                </View>
              </View>
              <TouchableOpacity
                style={styles.pricingCallBtn}
                onPress={() => Linking.openURL("tel:+919904643000")}
                activeOpacity={0.85}
              >
                <Phone size={16} color="#1E3A5F" />
                <Text style={styles.pricingCallText}>Call to Purchase: +91 99046 43000</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalDividerRow}>
              <View style={[styles.modalDividerLine, { backgroundColor: colors.border }]} />
              <Text style={[styles.modalDividerLabel, { color: colors.mutedForeground }]}>Already have a key?</Text>
              <View style={[styles.modalDividerLine, { backgroundColor: colors.border }]} />
            </View>

            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>License Key</Text>
            <TextInput
              style={[styles.fieldInput, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={licenseKeyInput}
              onChangeText={(t) => setLicenseKeyInput(t.toUpperCase())}
              placeholder="e.g. L5SZ4XIQ8GR0"
              placeholderTextColor={colors.mutedForeground}
              autoCapitalize="characters"
              autoCorrect={false}
            />

            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Phone Number</Text>
            <TextInput
              style={[styles.fieldInput, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={phoneInput}
              onChangeText={setPhoneInput}
              placeholder="e.g. 9876543210"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="phone-pad"
              autoCorrect={false}
            />

            <TouchableOpacity
              style={[styles.activateBtn, { backgroundColor: colors.primary, opacity: activating ? 0.7 : 1 }]}
              onPress={handleActivateLicense}
              disabled={activating}
              activeOpacity={0.8}
            >
              {activating ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.activateBtnText}>{t("activateLicense")}</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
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
  cancelPinBtn: { width: 64, height: 36, alignItems: "flex-start", justifyContent: "center" },
  pinTitle: { fontSize: 20, fontFamily: "Inter_600SemiBold" },
  licenseRow: { flexDirection: "row", alignItems: "flex-start", padding: 14, gap: 12 },
  pendingRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  licensedLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  licenseDetail: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 },
  freeRow: { padding: 14 },
  freeTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  freeDetail: { fontSize: 13, fontFamily: "Inter_400Regular" },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  cancelText: { fontSize: 16, fontFamily: "Inter_400Regular" },
  modalTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  modalBody: { padding: 24, alignItems: "stretch" },
  modalIconWrap: {
    alignSelf: "center",
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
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
  activateBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  activateBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },

  pricingCard: {
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  pricingTop: {
    backgroundColor: "#1E3A5F",
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 20,
    alignItems: "center",
  },
  pricingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#C9A84C",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 16,
  },
  pricingBadgeText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    color: "#1E3A5F",
    letterSpacing: 1,
  },
  pricingAmountRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 2,
  },
  pricingCurrency: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#C9A84C",
    marginTop: 6,
  },
  pricingAmount: {
    fontSize: 52,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    lineHeight: 58,
  },
  pricingSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.65)",
    marginTop: 2,
    marginBottom: 20,
  },
  pricingDivider: {
    width: "100%",
    height: 1,
    backgroundColor: "rgba(255,255,255,0.12)",
    marginBottom: 16,
  },
  pricingFeatures: { width: "100%", gap: 10 },
  pricingFeatureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  pricingFeatureText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.9)",
  },
  pricingCallBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#C9A84C",
    paddingVertical: 16,
  },
  pricingCallText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#1E3A5F",
  },
  modalDividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
  },
  modalDividerLine: { flex: 1, height: 1 },
  modalDividerLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
});
