import {
  ArrowLeft,
  CircleAlert,
  CircleCheck,
  DollarSign,
  FileText,
  Hash,
  Pencil,
  Phone,
  Plus,
  Trash2,
  User,
} from "lucide-react-native";
import * as Print from "expo-print";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AddPaymentModal from "@/components/AddPaymentModal";
import AddUnitModal from "@/components/AddUnitModal";
import AttachmentViewer from "@/components/AttachmentViewer";
import EmptyState from "@/components/EmptyState";
import PinConfirmModal from "@/components/PinConfirmModal";
import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { useColors } from "@/hooks/useColors";
import type { Payment } from "@/types";
import { isoToDDMMYYYY } from "@/utils/date";
import { telHref } from "@/utils/numberToWords";
import { buildUnitPdfHtml } from "@/utils/pdf";

function fmt(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

function shrinkSize(value: string, base: number, threshold: number = 10): number {
  if (value.length <= threshold) return base;
  const over = value.length - threshold;
  return Math.max(11, base - over * 1.1);
}

export default function UnitDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    units,
    projects,
    getUnitPayments,
    getUnitReceived,
    getUnitDue,
    deletePayment,
    deleteUnit,
  } = useApp();

  const unit = units.find((u) => u.id === id);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [editPayment, setEditPayment] = useState<Payment | undefined>();
  const [exporting, setExporting] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [viewProof, setViewProof] = useState<string | null>(null);
  const [showEditUnit, setShowEditUnit] = useState(false);
  const [pendingDeleteUnit, setPendingDeleteUnit] = useState(false);

  if (!unit) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <EmptyState icon={CircleAlert} title="Unit not found" />
      </View>
    );
  }

  const project = projects.find((p) => p.id === unit.projectId);
  const payments = getUnitPayments(unit.id).sort((a, b) => b.date.localeCompare(a.date));
  const received = getUnitReceived(unit.id);
  const due = getUnitDue(unit.id);
  const progress = unit.price > 0 ? Math.min(received / unit.price, 1) : 0;
  const isSold = unit.status === "sold";

  async function handleConfirmedDeleteUnit() {
    setPendingDeleteUnit(false);
    await deleteUnit(unit!.id);
    router.back();
  }

  async function handleExportPdf() {
    if (!unit || !project) return;
    setExporting(true);
    try {
      const html = buildUnitPdfHtml(project, unit, payments, received, due);
      const { uri } = await Print.printToFileAsync({ html, base64: false });
      if (Platform.OS !== "web") {
        const canShare = await Sharing.isAvailableAsync();
        if (canShare) {
          await Sharing.shareAsync(uri, { mimeType: "application/pdf", dialogTitle: `${unit!.title} Report` });
        } else {
          Alert.alert("PDF saved", `Saved to: ${uri}`);
        }
      } else {
        Alert.alert("PDF Generated", "PDF was generated successfully.");
      }
    } catch {
      Alert.alert("Error", "Could not generate PDF.");
    } finally {
      setExporting(false);
    }
  }

  async function handleConfirmedDelete() {
    if (!pendingDeleteId) return;
    const idToDelete = pendingDeleteId;
    setPendingDeleteId(null);
    await deletePayment(idToDelete);
  }

  function openEditPayment(payment: Payment) {
    setEditPayment(payment);
    setShowPaymentModal(true);
  }

  function openAddPayment() {
    setEditPayment(undefined);
    setShowPaymentModal(true);
  }

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const priceStr = fmt(unit.price);
  const receivedStr = fmt(received);
  const dueStr = fmt(due);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.primary }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>{unit.title}</Text>
          <View style={{ flexDirection: "row", gap: 4 }}>
            <TouchableOpacity onPress={() => setShowEditUnit(true)} style={styles.backBtn}>
              <Pencil size={18} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setPendingDeleteUnit(true)} style={styles.backBtn}>
              <Trash2 size={18} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleExportPdf}
              style={styles.backBtn}
              disabled={exporting}
            >
              <FileText size={20} color={exporting ? "rgba(255,255,255,0.3)" : "#fff"} />
            </TouchableOpacity>
          </View>
        </View>
        {project && (
          <Text style={styles.projectLabel}>{project.name}</Text>
        )}
        {(unit.customerName || unit.customerNumber || unit.customerRef) && (
          <View style={styles.customerBox}>
            {unit.customerName ? (
              <View style={styles.customerRow}>
                <User size={12} color="rgba(255,255,255,0.85)" />
                <Text style={styles.customerText} numberOfLines={1}>{unit.customerName}</Text>
              </View>
            ) : null}
            {unit.customerNumber ? (
              <TouchableOpacity
                style={styles.customerRow}
                onPress={() => {
                  Linking.openURL(telHref(unit.customerNumber!)).catch(() => {
                    Alert.alert("Unable to start call", "This device does not support phone calls.");
                  });
                }}
                activeOpacity={0.7}
              >
                <Phone size={12} color="rgba(255,255,255,0.85)" />
                <Text
                  style={[styles.customerText, { textDecorationLine: "underline" }]}
                  numberOfLines={1}
                >
                  {unit.customerNumber}
                </Text>
              </TouchableOpacity>
            ) : null}
            {unit.customerRef ? (
              <View style={styles.customerRow}>
                <Hash size={12} color="rgba(255,255,255,0.85)" />
                <Text style={styles.customerText} numberOfLines={1}>{unit.customerRef}</Text>
              </View>
            ) : null}
          </View>
        )}

        {/* Progress bar */}
        <View style={styles.progressWrap}>
          <View style={[styles.progressBar, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
            <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: isSold ? "#4ade80" : colors.gold }]} />
          </View>
          <View style={styles.progressLabels}>
            <Text style={styles.progressLabel}>{Math.round(progress * 100)}% received</Text>
            {isSold && (
              <View style={[styles.soldBadge, { backgroundColor: "#4ade80" }]}>
                <Text style={styles.soldText}>{t("sold")}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatItem label={t("price")} value={priceStr} color="#fff" />
          <View style={styles.statDivider} />
          <StatItem label={t("received")} value={receivedStr} color="#4ade80" />
          <View style={styles.statDivider} />
          <StatItem label={t("due")} value={dueStr} color={due > 0 ? "#fca5a5" : "#4ade80"} />
        </View>
      </View>

      {/* Payment History */}
      <FlatList
        data={payments}
        keyExtractor={(p) => p.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 24 + (Platform.OS === "web" ? 34 : 0) },
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <Text style={[styles.listHeading, { color: colors.foreground }]}>{t("paymentHistory")}</Text>
            <TouchableOpacity
              onPress={openAddPayment}
              style={[styles.addPayBtn, { backgroundColor: colors.success }]}
            >
              <Plus size={16} color="#fff" />
              <Text style={[styles.addPayBtnText, { color: "#fff" }]}>{t("recordPayment")}</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.paymentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.payIconWrap, { backgroundColor: "#F0FFF4" }]}>
              <CircleCheck size={18} color={colors.success} />
            </View>
            <View style={styles.payInfo}>
              <Text style={[styles.payAmount, { color: colors.foreground }]}>{fmt(item.amount)}</Text>
              <Text style={[styles.payMeta, { color: colors.mutedForeground }]}>
                {isoToDDMMYYYY(item.date)}
                {item.method ? ` · ${item.method}` : ""}
                {item.note ? ` · ${item.note}` : ""}
              </Text>
            </View>
            <View style={styles.payRight}>
              {item.proofUri ? (
                <TouchableOpacity
                  onPress={() => setViewProof(item.proofUri ?? null)}
                  activeOpacity={0.8}
                  hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                >
                  <Image source={{ uri: item.proofUri }} style={styles.proofThumb} />
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                onPress={() => openEditPayment(item)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={styles.payAction}
              >
                <Pencil size={15} color={colors.mutedForeground} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setPendingDeleteId(item.id)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={styles.payAction}
              >
                <Trash2 size={15} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={{ marginTop: 32 }}>
            <EmptyState icon={DollarSign} title={t("noPaymentsYet")} subtitle={t("tapToRecordPayment")} />
          </View>
        }
      />

      <AddPaymentModal
        visible={showPaymentModal}
        unitId={unit.id}
        editPayment={editPayment}
        onClose={() => { setShowPaymentModal(false); setEditPayment(undefined); }}
      />

      <AddUnitModal
        visible={showEditUnit}
        projectId={unit.projectId}
        editUnit={unit}
        onClose={() => setShowEditUnit(false)}
      />

      <PinConfirmModal
        visible={pendingDeleteUnit}
        title={t("deleteUnit")}
        message={`This will permanently remove unit "${unit.title}" and all its payment history. PIN verification required.`}
        onConfirm={handleConfirmedDeleteUnit}
        onCancel={() => setPendingDeleteUnit(false)}
      />

      <PinConfirmModal
        visible={!!pendingDeleteId}
        title={t("deletePayment")}
        message="This payment record will be permanently removed. PIN verification is required."
        onConfirm={handleConfirmedDelete}
        onCancel={() => setPendingDeleteId(null)}
      />

      <AttachmentViewer
        visible={!!viewProof}
        uri={viewProof}
        onClose={() => setViewProof(null)}
      />
    </View>
  );
}

function StatItem({ label, value, color }: { label: string; value: string; color: string }) {
  const size = shrinkSize(value, 18, 9);
  return (
    <View style={{ flex: 1, alignItems: "center", paddingHorizontal: 4 }}>
      <Text style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular" }}>{label}</Text>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
        style={{ fontSize: size, fontFamily: "Inter_700Bold", color, marginTop: 2 }}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16 },
  headerTop: { flexDirection: "row", alignItems: "center", gap: 12, paddingBottom: 4 },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff", textAlign: "left" },
  projectLabel: { fontSize: 13, color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular", textAlign: "left", paddingLeft: 48, marginBottom: 12 },
  customerBox: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 14,
    gap: 4,
  },
  customerRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  customerText: { fontSize: 13, color: "#fff", fontFamily: "Inter_500Medium", flexShrink: 1 },
  progressWrap: { marginBottom: 16, gap: 6 },
  progressBar: { height: 8, borderRadius: 4, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 4 },
  progressLabels: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  progressLabel: { fontSize: 12, color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular" },
  soldBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  soldText: { fontSize: 11, fontFamily: "Inter_700Bold", color: "#fff" },
  statsRow: { flexDirection: "row", alignItems: "center" },
  statDivider: { width: 1, height: 40, backgroundColor: "rgba(255,255,255,0.2)" },
  listContent: { padding: 16, gap: 10 },
  listHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  listHeading: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  addPayBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  addPayBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  paymentCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  payIconWrap: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  payInfo: { flex: 1 },
  payAmount: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  payMeta: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  payRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  payAction: { padding: 4 },
  proofThumb: { width: 40, height: 40, borderRadius: 8 },
});
