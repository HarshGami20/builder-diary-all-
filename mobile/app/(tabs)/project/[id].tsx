import {
  ArrowLeft,
  ChevronRight,
  CircleAlert,
  FileText,
  House,
  LayoutGrid,
  MapPin,
  Pencil,
  Plus,
  Search,
  Share2,
  Trash2,
  TrendingDown,
  User,
  Users,
  X,
} from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import * as Print from "expo-print";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import React, { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AddExpenseModal from "@/components/AddExpenseModal";
import { useLanguage } from "@/context/LanguageContext";
import AddInvestorModal from "@/components/AddInvestorModal";
import AddProjectModal from "@/components/AddProjectModal";
import AddUnitModal from "@/components/AddUnitModal";
import AttachmentViewer from "@/components/AttachmentViewer";
import EmptyState from "@/components/EmptyState";
import PinConfirmModal from "@/components/PinConfirmModal";
import ShareProjectModal from "@/components/ShareProjectModal";
import TypeDeleteConfirmModal from "@/components/TypeDeleteConfirmModal";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import type { Expense, Investor, Unit } from "@/types";
import { isoToDDMMYYYY } from "@/utils/date";
import { buildProjectPdfHtml } from "@/utils/pdf";
import { exportProjectBackup } from "@/utils/backup";

type Tab = "units" | "expenses" | "investors";
type UnitFilter = "all" | "sold" | "unsold";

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
  const { t } = useLanguage();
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
    deleteExpense,
    deleteInvestor,
    deleteProject,
    exportProject,
    payments,
  } = useApp();

  const project = projects.find((p) => p.id === id);
  const [tab, setTab] = useState<Tab>("units");
  const [showAddUnit, setShowAddUnit] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddInvestor, setShowAddInvestor] = useState(false);
  const [showEditProject, setShowEditProject] = useState(false);
  const [editUnit, setEditUnit] = useState<Unit | undefined>();
  const [editExpense, setEditExpense] = useState<Expense | undefined>();
  const [editInvestor, setEditInvestor] = useState<Investor | undefined>();
  const [exporting, setExporting] = useState(false);
  const [showDeleteProject, setShowDeleteProject] = useState(false);
  const [showShareCloud, setShowShareCloud] = useState(false);
  const [unitSearch, setUnitSearch] = useState("");
  const [unitFilter, setUnitFilter] = useState<UnitFilter>("all");
  const [expenseSearch, setExpenseSearch] = useState("");
  const [viewAttachment, setViewAttachment] = useState<string | null>(null);

  const projectId = project?.id ?? "";
  const allUnits = getProjectUnits(projectId);
  const allExpenses = getProjectExpenses(projectId);
  const allInvestors = getProjectInvestors(projectId);
  const units = useMemo(() => {
    const q = unitSearch.trim().toLowerCase();
    return allUnits.filter((u) => {
      if (unitFilter !== "all" && (u.status ?? "unsold") !== unitFilter) return false;
      if (!q) return true;
      return (
        u.title.toLowerCase().includes(q) ||
        (u.customerName ?? "").toLowerCase().includes(q) ||
        (u.customerNumber ?? "").toLowerCase().includes(q) ||
        (u.customerRef ?? "").toLowerCase().includes(q)
      );
    });
  }, [allUnits, unitSearch, unitFilter]);
  const expenses = useMemo(() => {
    const q = expenseSearch.trim().toLowerCase();
    const filtered = q
      ? allExpenses.filter(
          (e) =>
            e.title.toLowerCase().includes(q) ||
            e.category.toLowerCase().includes(q) ||
            (e.note ?? "").toLowerCase().includes(q)
        )
      : allExpenses;
    return [...filtered].sort((a, b) => {
      const d = b.date.localeCompare(a.date);
      return d !== 0 ? d : b.id.localeCompare(a.id);
    });
  }, [allExpenses, expenseSearch]);
  const investors = useMemo(
    () =>
      [...allInvestors].sort((a, b) => {
        const d = b.date.localeCompare(a.date);
        return d !== 0 ? d : b.id.localeCompare(a.id);
      }),
    [allInvestors]
  );

  if (!project) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <EmptyState icon={CircleAlert} title="Project not found" />
      </View>
    );
  }

  const received = getProjectReceived(project.id);
  const due = getProjectDue(project.id);
  const expenseTotal = getProjectExpenseTotal(project.id);
  const investmentTotal = getProjectInvestmentTotal(project.id);
  const sold = getSoldCount(project.id);
  const totalReceivable = allUnits.reduce((s, u) => s + u.price, 0);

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

  async function handleShareProject() {
    if (!project) return;
    try {
      const payload = await exportProject(project.id);
      await exportProjectBackup(payload, project.name);
    } catch {
      Alert.alert("Error", "Could not share project file.");
    }
  }

  async function handleExportPdf() {
    if (!project) return;
    setExporting(true);
    try {
      const projectPayments = payments.filter((p) =>
        allUnits.some((u) => u.id === p.unitId)
      );
      const html = buildProjectPdfHtml(project, allUnits, projectPayments, allExpenses, allInvestors, received, due);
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

  const TABS: { key: Tab; label: string; Icon: LucideIcon }[] = [
    { key: "units", label: t("units"), Icon: LayoutGrid },
    { key: "expenses", label: t("expenses"), Icon: TrendingDown },
    { key: "investors", label: t("investors"), Icon: Users },
  ];

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.primary }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>{project.name}</Text>
          <View style={{ flexDirection: "row", gap: 4 }}>
            <TouchableOpacity onPress={() => setShowEditProject(true)} style={styles.backBtn}>
              <Pencil size={19} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowShareCloud(true)} style={styles.backBtn}>
              <Users size={19} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleShareProject} style={styles.backBtn}>
              <Share2 size={19} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleExportPdf} style={styles.backBtn} disabled={exporting}>
              <FileText size={20} color={exporting ? "rgba(255,255,255,0.3)" : "#fff"} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowDeleteProject(true)} style={styles.backBtn}>
              <Trash2 size={20} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.headerMeta}>
          <MapPin size={13} color="rgba(255,255,255,0.7)" />
          <Text style={styles.headerMetaText}>{project.location}</Text>
          <Text style={styles.headerMetaDot}>·</Text>
          <Text style={styles.headerMetaText}>{t("started")} {isoToDDMMYYYY(project.startDate)}</Text>
          {project.projectType ? (
            <>
              <Text style={styles.headerMetaDot}>·</Text>
              <Text style={styles.headerMetaText}>{project.projectType}</Text>
            </>
          ) : null}
        </View>

        {/* Summary Cards */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.summaryScroll}>
          <View style={styles.summaryRow}>
            <SummaryCard label={t("totalAmt")} value={fmt(totalReceivable)} color="#c4b5fd" />
            <SummaryCard label={t("received")} value={fmt(received)} color="#4ade80" />
            <SummaryCard label={t("balanceDue")} value={fmt(due)} color="#fca5a5" />
            <SummaryCard label={t("totalExpense")} value={fmt(expenseTotal)} color="#fdba74" />
            <SummaryCard label={t("investment")} value={fmt(investmentTotal)} color="#93c5fd" />
            <SummaryCard
              label={`${sold}/${project.numUnits} ${t("soldLabel")}`}
              value={`${project.numUnits} ${t("units")}`}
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
              <t.Icon size={14} color={tab === t.key ? colors.primary : "rgba(255,255,255,0.7)"} />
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
            />
          )}
          ListEmptyComponent={
            <View style={{ marginTop: 48 }}>
              <EmptyState
                icon={LayoutGrid}
                title={allUnits.length === 0 ? t("noUnitsYet") : t("noMatchingUnits")}
                subtitle={allUnits.length === 0 ? t("addUnitsToTrack") : t("tryDifferentFilter")}
              />
            </View>
          }
          ListHeaderComponent={
            <View style={{ gap: 10 }}>
              <TouchableOpacity
                onPress={() => { setEditUnit(undefined); setShowAddUnit(true); }}
                style={[styles.addRowBtn, { backgroundColor: colors.primary }]}
              >
                <Plus size={18} color="#fff" />
                <Text style={[styles.addRowBtnText, { color: "#fff" }]}>{t("addUnit")}</Text>
              </TouchableOpacity>
              <SearchBar
                value={unitSearch}
                onChangeText={setUnitSearch}
                placeholder={t("searchByUnitRef")}
                colors={colors}
              />
              <FilterChips
                value={unitFilter}
                onChange={setUnitFilter}
                colors={colors}
                counts={{
                  all: allUnits.length,
                  sold: allUnits.filter((u) => (u.status ?? "unsold") === "sold").length,
                  unsold: allUnits.filter((u) => (u.status ?? "unsold") === "unsold").length,
                }}
              />
            </View>
          }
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
              documentUri={item.documentUri}
              colors={colors}
              onEdit={() => { setEditExpense(item); setShowAddExpense(true); }}
              onDelete={() => confirmDelete("Expense", () => deleteExpense(item.id))}
              onOpenAttachment={() => item.documentUri && setViewAttachment(item.documentUri)}
            />
          )}
          ListEmptyComponent={
            <View style={{ marginTop: 48 }}>
              <EmptyState
                icon={TrendingDown}
                title={allExpenses.length === 0 ? t("noExpensesYet") : t("noMatchingExpenses")}
                subtitle={allExpenses.length === 0 ? t("trackProjectExpenses") : t("tryDifferentSearch")}
              />
            </View>
          }
          ListHeaderComponent={
            <View style={{ gap: 10 }}>
              <TouchableOpacity
                onPress={() => { setEditExpense(undefined); setShowAddExpense(true); }}
                style={[styles.addRowBtn, { backgroundColor: colors.primary }]}
              >
                <Plus size={18} color="#fff" />
                <Text style={[styles.addRowBtnText, { color: "#fff" }]}>{t("addExpense")}</Text>
              </TouchableOpacity>
              <SearchBar
                value={expenseSearch}
                onChangeText={setExpenseSearch}
                placeholder={t("searchByExpense")}
                colors={colors}
              />
            </View>
          }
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
              proofUri={item.proofUri}
              colors={colors}
              onEdit={() => { setEditInvestor(item); setShowAddInvestor(true); }}
              onDelete={() => confirmDelete("Investor", () => deleteInvestor(item.id))}
              onOpenAttachment={() => item.proofUri && setViewAttachment(item.proofUri)}
            />
          )}
          ListEmptyComponent={<View style={{ marginTop: 48 }}><EmptyState icon={Users} title={t("noInvestorsYet")} subtitle={t("addInvestorsToTrack")} /></View>}
          ListHeaderComponent={
            <TouchableOpacity
              onPress={() => { setEditInvestor(undefined); setShowAddInvestor(true); }}
              style={[styles.addRowBtn, { backgroundColor: colors.primary }]}
            >
              <Plus size={18} color="#fff" />
              <Text style={[styles.addRowBtnText, { color: "#fff" }]}>{t("addInvestor")}</Text>
            </TouchableOpacity>
          }
          scrollEnabled={!!investors.length}
          showsVerticalScrollIndicator={false}
        />
      )}

      <AttachmentViewer
        visible={!!viewAttachment}
        uri={viewAttachment}
        onClose={() => setViewAttachment(null)}
      />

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

      <AddProjectModal
        visible={showEditProject}
        editProject={project}
        onClose={() => setShowEditProject(false)}
        onUpdated={() => setShowEditProject(false)}
      />

      <TypeDeleteConfirmModal
        visible={showDeleteProject}
        title={t("deleteProject")}
        message={`This will permanently remove project "${project.name}" along with all ${allUnits.length} units, ${allExpenses.length} expenses and ${allInvestors.length} investor entries.`}
        onConfirm={handleConfirmedDeleteProject}
        onCancel={() => setShowDeleteProject(false)}
      />

      <ShareProjectModal
        visible={showShareCloud}
        projectId={project.id}
        projectName={project.name}
        onClose={() => setShowShareCloud(false)}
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
}: {
  title: string;
  price: number;
  status: "sold" | "unsold";
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
  onPress: () => void;
}) {
  const isSold = status === "sold";
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[rowStyles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      activeOpacity={0.8}
    >
      <View style={[rowStyles.iconWrap, { backgroundColor: colors.secondary }]}>
        <House size={18} color={colors.primary} />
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
      <ChevronRight size={18} color={colors.mutedForeground} />
    </TouchableOpacity>
  );
}

function ExpenseRow({
  title,
  category,
  date,
  amount,
  documentUri,
  colors,
  onEdit,
  onDelete,
  onOpenAttachment,
}: {
  title: string;
  category: string;
  date: string;
  amount: number;
  documentUri?: string;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
  onEdit: () => void;
  onDelete: () => void;
  onOpenAttachment: () => void;
}) {
  return (
    <View style={[rowStyles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[rowStyles.iconWrap, { backgroundColor: "#FFF5F5" }]}>
        <TrendingDown size={18} color={colors.destructive} />
      </View>
      <View style={rowStyles.info}>
        <Text style={[rowStyles.title, { color: colors.foreground }]}>{title}</Text>
        <Text style={[rowStyles.sub, { color: colors.mutedForeground }]}>{category} · {date}</Text>
      </View>
      <Text style={[rowStyles.amount, { color: colors.destructive }]}>₹{amount.toLocaleString("en-IN")}</Text>
      {documentUri ? (
        <AttachmentThumb uri={documentUri} colors={colors} onPress={onOpenAttachment} />
      ) : null}
      <TouchableOpacity onPress={onEdit} style={rowStyles.actionBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Pencil size={15} color={colors.mutedForeground} />
      </TouchableOpacity>
      <TouchableOpacity onPress={onDelete} style={rowStyles.actionBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Trash2 size={15} color={colors.mutedForeground} />
      </TouchableOpacity>
    </View>
  );
}

function InvestorRow({
  name,
  amount,
  date,
  note,
  proofUri,
  colors,
  onEdit,
  onDelete,
  onOpenAttachment,
}: {
  name: string;
  amount: number;
  date: string;
  note?: string;
  proofUri?: string;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
  onEdit: () => void;
  onDelete: () => void;
  onOpenAttachment: () => void;
}) {
  return (
    <View style={[rowStyles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[rowStyles.iconWrap, { backgroundColor: "#EBF8FF" }]}>
        <User size={18} color="#3182CE" />
      </View>
      <View style={rowStyles.info}>
        <Text style={[rowStyles.title, { color: colors.foreground }]}>{name}</Text>
        <Text style={[rowStyles.sub, { color: colors.mutedForeground }]}>{date}{note ? ` · ${note}` : ""}</Text>
      </View>
      <Text style={[rowStyles.amount, { color: "#3182CE" }]}>₹{amount.toLocaleString("en-IN")}</Text>
      {proofUri ? (
        <AttachmentThumb uri={proofUri} colors={colors} onPress={onOpenAttachment} />
      ) : null}
      <TouchableOpacity onPress={onEdit} style={rowStyles.actionBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Pencil size={15} color={colors.mutedForeground} />
      </TouchableOpacity>
      <TouchableOpacity onPress={onDelete} style={rowStyles.actionBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Trash2 size={15} color={colors.mutedForeground} />
      </TouchableOpacity>
    </View>
  );
}

function AttachmentThumb({
  uri,
  colors,
  onPress,
}: {
  uri: string;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
  onPress: () => void;
}) {
  const isImage = /\.(png|jpe?g|gif|webp|heic|heif|bmp)$/i.test(uri.split("?")[0]) || uri.startsWith("data:image");
  return (
    <TouchableOpacity onPress={onPress} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }} activeOpacity={0.8}>
      {isImage ? (
        <Image source={{ uri }} style={rowStyles.thumb} />
      ) : (
        <View style={[rowStyles.thumb, { backgroundColor: colors.muted, alignItems: "center", justifyContent: "center" }]}>
          <FileText size={16} color={colors.mutedForeground} />
        </View>
      )}
    </TouchableOpacity>
  );
}

function SearchBar({
  value,
  onChangeText,
  placeholder,
  colors,
}: {
  value: string;
  onChangeText: (s: string) => void;
  placeholder: string;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
}) {
  return (
    <View style={[searchStyles.wrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Search size={16} color={colors.mutedForeground} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        style={[searchStyles.input, { color: colors.foreground }]}
      />
      {value.length > 0 ? (
        <TouchableOpacity onPress={() => onChangeText("")} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <X size={16} color={colors.mutedForeground} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

function FilterChips({
  value,
  onChange,
  colors,
  counts,
}: {
  value: UnitFilter;
  onChange: (v: UnitFilter) => void;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
  counts: { all: number; sold: number; unsold: number };
}) {
  const options: { key: UnitFilter; label: string }[] = [
    { key: "all", label: `All (${counts.all})` },
    { key: "unsold", label: `Unsold (${counts.unsold})` },
    { key: "sold", label: `Sold (${counts.sold})` },
  ];
  return (
    <View style={[searchStyles.chipsRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {options.map((opt) => {
        const active = value === opt.key;
        return (
          <TouchableOpacity
            key={opt.key}
            onPress={() => onChange(opt.key)}
            style={[searchStyles.chip, active && { backgroundColor: colors.primary }]}
          >
            <Text
              style={[
                searchStyles.chipText,
                { color: active ? colors.primaryForeground : colors.mutedForeground },
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const searchStyles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 10 : 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  input: { flex: 1, fontFamily: "Inter_400Regular", fontSize: 14, padding: 0 },
  chipsRow: { flexDirection: "row", padding: 4, borderRadius: 10, borderWidth: 1, gap: 4 },
  chip: { flex: 1, alignItems: "center", paddingVertical: 8, borderRadius: 8 },
  chipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
});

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
  thumb: { width: 36, height: 36, borderRadius: 8 },
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 0 },
  headerTop: { flexDirection: "row", alignItems: "center", gap: 8, paddingBottom: 0 },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff", textAlign: "left" },
  headerMeta: { flexDirection: "row", alignItems: "center", gap: 4, paddingBottom: 18, paddingLeft: 44 },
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
