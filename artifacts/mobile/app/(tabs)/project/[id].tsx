import { Feather } from "@expo/vector-icons";
import * as Print from "expo-print";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AddExpenseModal from "@/components/AddExpenseModal";
import AddInvestorModal from "@/components/AddInvestorModal";
import AddUnitModal from "@/components/AddUnitModal";
import EmptyState from "@/components/EmptyState";
import PinConfirmModal from "@/components/PinConfirmModal";
import TypeDeleteConfirmModal from "@/components/TypeDeleteConfirmModal";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import type { Expense, Investor, Unit } from "@/types";
import { isoToDDMMYYYY } from "@/utils/date";
import { buildProjectPdfHtml } from "@/utils/pdf";

type Tab = "units" | "expenses" | "investors";

function fmt(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

function shrinkSize(value: string, base: number, threshold: number = 10): number {
  if (value.length <= threshold) return base;
  const over = value.length - threshold;
  return Math.max(13, base - over * 1.1);
}

export default function ProjectDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    projects,
    getProjectUnits,
    getProjectExpenses,
    getProjectInvestors,
    getProjectReceived,
    getProjectDue,
    getProjectExpenseTotal,
    getProjectInvestmentTotal,
    getSoldCount,
    deleteUnit,
    deleteExpense,
    deleteInvestor,
    deleteProject,
    payments,
  } = useApp();

  const project = projects.find((p) => p.id === id);
  const [tab, setTab] = useState<Tab>("units");
  const [showAddUnit, setShowAddUnit] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddInvestor, setShowAddInvestor] = useState(false);
  const [editUnit, setEditUnit] = useState<Unit | undefined>();
  const [editExpense, setEditExpense] = useState<Expense | undefined>();
  const [editInvestor, setEditInvestor] = useState<Investor | undefined>();
  const [exporting, setExporting] = useState(false);
  const [pendingDeleteUnit, setPendingDeleteUnit] = useState<Unit | null>(null);
  const [showDeleteProject, setShowDeleteProject] = useState(false);

  if (!project) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <EmptyState icon="alert-circle" title="Project not found" />
      </View>
    );
  }

  const units = getProjectUnits(project.id);
  const expenses = getProjectExpenses(project.id);
  const investors = getProjectInvestors(project.id);
  const received = getProjectReceived(project.id);
  const due = getProjectDue(project.id);
  const expenseTotal = getProjectExpenseTotal(project.id);
  const investmentTotal = getProjectInvestmentTotal(project.id);
  const sold = getSoldCount(project.id);

  function confirmDelete(type: string, onConfirm: () => void) {
    Alert.alert(`Delete ${type}`, `Are you sure you want to delete this ${type.toLowerCase()}?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: onConfirm },
    ]);
  }

  async function handleConfirmedDeleteProject() {
    if (!project) return;
    const projectId = project.id;
    setShowDeleteProject(false);
    await deleteProject(projectId);
    router.replace("/home");
  }

  async function handleConfirmedDeleteUnit() {
    if (!pendingDeleteUnit) return;
    const idToDelete = pendingDeleteUnit.id;
    setPendingDeleteUnit(null);
    await deleteUnit(idToDelete);
  }

  async function handleExportPdf() {
    if (!project) return;
    setExporting(true);
    try {
      const projectPayments = payments.filter((p) =>
        units.some((u) => u.id === p.unitId)
      );
      const html = buildProjectPdfHtml(project, units, projectPayments, expenses, investors, received, due);
      const { uri } = await Print.printToFileAsync({ html, base64: false });
      if (Platform.OS !== "web") {
        const canShare = await Sharing.isAvailableAsync();
        if (canShare) {
          await Sharing.shareAsync(uri, {
            mimeType: "application/pdf",
            dialogTitle: `${project.name} Report`,
          });
        } else {
          Alert.alert("PDF saved", `Saved to: ${uri}`);
        }
      } else {
        Alert.alert("PDF Generated", "Report generated successfully.");
      }
    } catch {
      Alert.alert("Error", "Could not generate PDF.");
    } finally {
      setExporting(false);
    }
  }

  const TABS: { key: Tab; label: string; icon: keyof typeof Feather.glyphMap }[] = [
    { key: "units", label: "Units", icon: "grid" },
    { key: "expenses", label: "Expenses", icon: "trending-down" },
    { key: "investors", label: "Investors", icon: "users" },
  ];

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.primary }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>{project.name}</Text>
          <View style={{ flexDirection: "row", gap: 4 }}>
            <TouchableOpacity onPress={handleExportPdf} style={styles.backBtn} disabled={exporting}>
              <Feather name="file-text" size={20} color={exporting ? "rgba(255,255,255,0.3)" : "#fff"} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowDeleteProject(true)} style={styles.backBtn}>
              <Feather name="trash-2" size={20} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.headerMeta}>
          <Feather name="map-pin" size={13} color="rgba(255,255,255,0.7)" />
          <Text style={styles.headerMetaText}>{project.location}</Text>
          <Text style={styles.headerMetaDot}>·</Text>
          <Text style={styles.headerMetaText}>Started {isoToDDMMYYYY(project.startDate)}</Text>
        </View>

        {/* Summary Cards */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.summaryScroll}>
          <View style={styles.summaryRow}>
            <SummaryCard label="Received" value={fmt(received)} color="#4ade80" />
            <SummaryCard label="Balance Due" value={fmt(due)} color="#fca5a5" />
            <SummaryCard label="Total Expense" value={fmt(expenseTotal)} color="#fdba74" />
            <SummaryCard label="Investment" value={fmt(investmentTotal)} color="#93c5fd" />
            <SummaryCard
              label={`${sold}/${project.numUnits} Sold`}
              value={`${project.numUnits} Units`}
              color="rgba(255,255,255,0.85)"
            />
          </View>
        </ScrollView>

        {/* Tabs */}
        <View style={styles.tabRow}>
          {TABS.map((t) => (
            <TouchableOpacity
              key={t.key}
              onPress={() => setTab(t.key)}
              style={[styles.tabBtn, tab === t.key && styles.tabBtnActive]}
            >
              <Feather name={t.icon} size={14} color={tab === t.key ? colors.primary : "rgba(255,255,255,0.7)"} />
              <Text style={[styles.tabBtnText, { color: tab === t.key ? colors.primary : "rgba(255,255,255,0.7)" }]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Tab Content */}
      {tab === "units" && (
        <FlatList
          data={units}
          keyExtractor={(u) => u.id}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 24 + (Platform.OS === "web" ? 34 : 0) }]}
          renderItem={({ item }) => (
            <UnitRow
              title={item.title}
              price={item.price}
              status={item.status ?? "unsold"}
              colors={colors}
              onPress={() => router.push({ pathname: "/unit/[id]", params: { id: item.id, projectId: project.id } })}
              onEdit={() => { setEditUnit(item); setShowAddUnit(true); }}
              onDelete={() => setPendingDeleteUnit(item)}
            />
          )}
          ListEmptyComponent={<View style={{ marginTop: 48 }}><EmptyState icon="grid" title="No units yet" subtitle="Add units to track payments" /></View>}
          ListHeaderComponent={
            <TouchableOpacity
              onPress={() => { setEditUnit(undefined); setShowAddUnit(true); }}
              style={[styles.addRowBtn, { backgroundColor: colors.primary }]}
            >
              <Feather name="plus" size={18} color="#fff" />
              <Text style={[styles.addRowBtnText, { color: "#fff" }]}>Add Unit</Text>
            </TouchableOpacity>
          }
          scrollEnabled={!!units.length}
          showsVerticalScrollIndicator={false}
        />
      )}

      {tab === "expenses" && (
        <FlatList
          data={expenses}
          keyExtractor={(e) => e.id}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 24 + (Platform.OS === "web" ? 34 : 0) }]}
          renderItem={({ item }) => (
            <ExpenseRow
              title={item.title}
              category={item.category}
              date={isoToDDMMYYYY(item.date)}
              amount={item.amount}
              hasDoc={!!item.documentUri}
              colors={colors}
              onEdit={() => { setEditExpense(item); setShowAddExpense(true); }}
              onDelete={() => confirmDelete("Expense", () => deleteExpense(item.id))}
            />
          )}
          ListEmptyComponent={<View style={{ marginTop: 48 }}><EmptyState icon="trending-down" title="No expenses yet" subtitle="Track project expenses here" /></View>}
          ListHeaderComponent={
            <TouchableOpacity
              onPress={() => { setEditExpense(undefined); setShowAddExpense(true); }}
              style={[styles.addRowBtn, { backgroundColor: colors.primary }]}
            >
              <Feather name="plus" size={18} color="#fff" />
              <Text style={[styles.addRowBtnText, { color: "#fff" }]}>Add Expense</Text>
            </TouchableOpacity>
          }
          scrollEnabled={!!expenses.length}
          showsVerticalScrollIndicator={false}
        />
      )}

      {tab === "investors" && (
        <FlatList
          data={investors}
          keyExtractor={(i) => i.id}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 24 + (Platform.OS === "web" ? 34 : 0) }]}
          renderItem={({ item }) => (
            <InvestorRow
              name={item.name}
              amount={item.amount}
              date={isoToDDMMYYYY(item.date)}
              note={item.note}
              hasProof={!!item.proofUri}
              colors={colors}
              onEdit={() => { setEditInvestor(item); setShowAddInvestor(true); }}
              onDelete={() => confirmDelete("Investor", () => deleteInvestor(item.id))}
            />
          )}
          ListEmptyComponent={<View style={{ marginTop: 48 }}><EmptyState icon="users" title="No investors yet" subtitle="Track investor funds here" /></View>}
          ListHeaderComponent={
            <TouchableOpacity
              onPress={() => { setEditInvestor(undefined); setShowAddInvestor(true); }}
              style={[styles.addRowBtn, { backgroundColor: colors.primary }]}
            >
              <Feather name="plus" size={18} color="#fff" />
              <Text style={[styles.addRowBtnText, { color: "#fff" }]}>Add Investor</Text>
            </TouchableOpacity>
          }
          scrollEnabled={!!investors.length}
          showsVerticalScrollIndicator={false}
        />
      )}

      <AddUnitModal
        visible={showAddUnit}
        projectId={project.id}
        editUnit={editUnit}
        onClose={() => { setShowAddUnit(false); setEditUnit(undefined); }}
      />
      <AddExpenseModal
        visible={showAddExpense}
        projectId={project.id}
        editExpense={editExpense}
        onClose={() => { setShowAddExpense(false); setEditExpense(undefined); }}
      />
      <AddInvestorModal
        visible={showAddInvestor}
        projectId={project.id}
        editInvestor={editInvestor}
        onClose={() => { setShowAddInvestor(false); setEditInvestor(undefined); }}
      />

      <PinConfirmModal
        visible={!!pendingDeleteUnit}
        title="Delete Unit"
        message={`This will permanently remove unit "${pendingDeleteUnit?.title}" and all of its payment history. PIN verification is required.`}
        onConfirm={handleConfirmedDeleteUnit}
        onCancel={() => setPendingDeleteUnit(null)}
      />

      <TypeDeleteConfirmModal
        visible={showDeleteProject}
        title="Delete Project"
        message={`This will permanently remove project "${project.name}" along with all ${units.length} units, ${expenses.length} expenses and ${investors.length} investor entries.`}
        onConfirm={handleConfirmedDeleteProject}
        onCancel={() => setShowDeleteProject(false)}
      />
    </View>
  );
}

function SummaryCard({ label, value, color }: { label: string; value: string; color: string }) {
  const size = shrinkSize(value, 20, 10);
  return (
    <View style={[summaryStyles.card, { borderColor: "rgba(255,255,255,0.2)" }]}>
      <Text style={[summaryStyles.label, { color: "rgba(255,255,255,0.7)" }]}>{label}</Text>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.65}
        style={[summaryStyles.value, { color, fontSize: size }]}
      >
        {value}
      </Text>
    </View>
  );
}

const summaryStyles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minWidth: 150,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  label: { fontSize: 12, fontFamily: "Inter_400Regular" },
  value: { fontFamily: "Inter_700Bold", marginTop: 2 },
});

function UnitRow({
  title,
  price,
  status,
  colors,
  onPress,
  onEdit,
  onDelete,
}: {
  title: string;
  price: number;
  status: "sold" | "unsold";
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const isSold = status === "sold";
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[rowStyles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      activeOpacity={0.8}
    >
      <View style={[rowStyles.iconWrap, { backgroundColor: colors.secondary }]}>
        <Feather name="home" size={18} color={colors.primary} />
      </View>
      <View style={rowStyles.info}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <Text style={[rowStyles.title, { color: colors.foreground }]}>{title}</Text>
          <View style={[rowStyles.statusPill, { backgroundColor: isSold ? "#DCFCE7" : colors.muted }]}>
            <Text style={[rowStyles.statusText, { color: isSold ? "#15803D" : colors.mutedForeground }]}>
              {isSold ? "SOLD" : "UNSOLD"}
            </Text>
          </View>
        </View>
        <Text style={[rowStyles.sub, { color: colors.mutedForeground }]}>Price: ₹{price.toLocaleString("en-IN")}</Text>
      </View>
      <TouchableOpacity onPress={onEdit} style={rowStyles.actionBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Feather name="edit-2" size={15} color={colors.mutedForeground} />
      </TouchableOpacity>
      <TouchableOpacity onPress={onDelete} style={rowStyles.actionBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Feather name="trash-2" size={15} color={colors.destructive} />
      </TouchableOpacity>
      <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
    </TouchableOpacity>
  );
}

function ExpenseRow({
  title,
  category,
  date,
  amount,
  hasDoc,
  colors,
  onEdit,
  onDelete,
}: {
  title: string;
  category: string;
  date: string;
  amount: number;
  hasDoc: boolean;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <View style={[rowStyles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[rowStyles.iconWrap, { backgroundColor: "#FFF5F5" }]}>
        <Feather name="trending-down" size={18} color={colors.destructive} />
      </View>
      <View style={rowStyles.info}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text style={[rowStyles.title, { color: colors.foreground }]}>{title}</Text>
          {hasDoc && <Feather name="paperclip" size={12} color={colors.mutedForeground} />}
        </View>
        <Text style={[rowStyles.sub, { color: colors.mutedForeground }]}>{category} · {date}</Text>
      </View>
      <Text style={[rowStyles.amount, { color: colors.destructive }]}>₹{amount.toLocaleString("en-IN")}</Text>
      <TouchableOpacity onPress={onEdit} style={rowStyles.actionBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Feather name="edit-2" size={15} color={colors.mutedForeground} />
      </TouchableOpacity>
      <TouchableOpacity onPress={onDelete} style={rowStyles.actionBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Feather name="trash-2" size={15} color={colors.mutedForeground} />
      </TouchableOpacity>
    </View>
  );
}

function InvestorRow({
  name,
  amount,
  date,
  note,
  hasProof,
  colors,
  onEdit,
  onDelete,
}: {
  name: string;
  amount: number;
  date: string;
  note?: string;
  hasProof: boolean;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <View style={[rowStyles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[rowStyles.iconWrap, { backgroundColor: "#EBF8FF" }]}>
        <Feather name="user" size={18} color="#3182CE" />
      </View>
      <View style={rowStyles.info}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text style={[rowStyles.title, { color: colors.foreground }]}>{name}</Text>
          {hasProof && <Feather name="image" size={12} color={colors.mutedForeground} />}
        </View>
        <Text style={[rowStyles.sub, { color: colors.mutedForeground }]}>{date}{note ? ` · ${note}` : ""}</Text>
      </View>
      <Text style={[rowStyles.amount, { color: "#3182CE" }]}>₹{amount.toLocaleString("en-IN")}</Text>
      <TouchableOpacity onPress={onEdit} style={rowStyles.actionBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Feather name="edit-2" size={15} color={colors.mutedForeground} />
      </TouchableOpacity>
      <TouchableOpacity onPress={onDelete} style={rowStyles.actionBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Feather name="trash-2" size={15} color={colors.mutedForeground} />
      </TouchableOpacity>
    </View>
  );
}

const rowStyles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  iconWrap: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  info: { flex: 1 },
  title: { fontSize: 15, fontFamily: "Inter_500Medium" },
  sub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  amount: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  actionBtn: { padding: 4 },
  statusPill: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  statusText: { fontSize: 9, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 0 },
  headerTop: { flexDirection: "row", alignItems: "center", gap: 8, paddingBottom: 6 },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff", textAlign: "center" },
  headerMeta: { flexDirection: "row", alignItems: "center", gap: 4, paddingBottom: 14 },
  headerMetaText: { fontSize: 13, color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular" },
  headerMetaDot: { color: "rgba(255,255,255,0.5)", marginHorizontal: 2 },
  summaryScroll: { marginHorizontal: -20, paddingLeft: 20 },
  summaryRow: { flexDirection: "row", gap: 10, paddingRight: 20, paddingBottom: 16 },
  tabRow: {
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.15)",
    borderRadius: 12,
    padding: 4,
    marginBottom: 0,
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 9,
  },
  tabBtnActive: { backgroundColor: "#fff" },
  tabBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  listContent: { padding: 16, gap: 10 },
  addRowBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    borderRadius: 12,
    marginBottom: 4,
  },
  addRowBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
