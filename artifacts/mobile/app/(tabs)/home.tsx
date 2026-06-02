import { House, Plus, Settings, Star } from "lucide-react-native";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AddProjectModal from "@/components/AddProjectModal";
import EmptyState from "@/components/EmptyState";
import ProjectCard from "@/components/ProjectCard";
import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { useLicense } from "@/context/LicenseContext";
import { useColors } from "@/hooks/useColors";

export default function HomeScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const { isLicensed } = useLicense();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { projects: rawProjects } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const projects = React.useMemo(
    () => [...rawProjects].sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "")),
    [rawProjects]
  );

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.appName, { color: colors.primary }]}>{t("appName")}</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              {projects.length === 0 ? t("noProjectsYet") : `${projects.length} project${projects.length !== 1 ? "s" : ""}`}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => router.push("/settings")}
              style={[styles.iconBtn, { backgroundColor: colors.muted }]}
            >
              <Settings size={20} color={colors.mutedForeground} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setShowAdd(true)}
              style={[styles.addBtn, { backgroundColor: colors.primary }]}
            >
              <Plus size={20} color={colors.primaryForeground} />
              <Text style={[styles.addBtnText, { color: colors.primaryForeground }]}>{t("newProject")}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {!isLicensed && (
        <TouchableOpacity
          onPress={() => Linking.openURL("tel:+919904643000")}
          style={[styles.proBanner, { backgroundColor: "#C9A84C" }]}
          activeOpacity={0.85}
        >
          <Star size={16} color="#fff" fill="#fff" />
          <Text style={styles.proBannerText}>{t("upgradePro")}</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={projects}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 24 + (Platform.OS === "web" ? 34 : 0) },
        ]}
        renderItem={({ item }) => (
          <ProjectCard
            project={item}
            onPress={() => router.push({ pathname: "/project/[id]", params: { id: item.id } })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <EmptyState
              icon={House}
              title="No projects yet"
              subtitle="Tap 'New Project' to start tracking your real estate projects"
            />
          </View>
        }
        scrollEnabled={projects.length > 0}
        showsVerticalScrollIndicator={false}
      />

      <AddProjectModal
        visible={showAdd}
        onClose={() => setShowAdd(false)}
        onCreated={(id) => {
          setShowAdd(false);
          router.push({ pathname: "/project/[id]", params: { id } });
        }}
      />
    </View>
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
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  appName: { fontSize: 20, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  headerActions: { flexDirection: "row", gap: 10, alignItems: "center" },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  addBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  list: { padding: 16, gap: 12 },
  emptyWrap: { flex: 1, marginTop: 80 },
  proBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  proBannerText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});
