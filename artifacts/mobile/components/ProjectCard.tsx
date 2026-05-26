import { ChevronRight, MapPin } from "lucide-react-native";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { Project } from "@/types";
import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { useColors } from "@/hooks/useColors";

interface ProjectCardProps {
  project: Project;
  onPress: () => void;
}

function fmt(n: number) {
  return n.toLocaleString("en-IN");
}

export default function ProjectCard({ project, onPress }: ProjectCardProps) {
  const colors = useColors();
  const { t } = useLanguage();
  const { getProjectUnits, getSoldCount, getProjectReceived } = useApp();
  const sold = getSoldCount(project.id);
  const received = getProjectReceived(project.id);

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.body}>
        <View style={styles.row}>
          <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
            {project.name}
          </Text>
          <ChevronRight size={18} color={colors.mutedForeground} />
        </View>
        <View style={styles.metaRow}>
          <MapPin size={12} color={colors.mutedForeground} />
          <Text style={[styles.meta, { color: colors.mutedForeground }]} numberOfLines={1}>
            {project.location}
          </Text>
        </View>
        <View style={styles.statsRow}>
          <View style={[styles.badge, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.badgeText, { color: colors.primary }]}>
              {sold} / {project.numUnits} {t("soldLabel")}
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: colors.muted }]}>
            <Text style={[styles.badgeText, { color: colors.mutedForeground }]}>
              {project.numUnits} {t("units")}
            </Text>
          </View>
          {received > 0 ? (
            <View style={[styles.badge, { backgroundColor: "#F0FFF4" }]}>
              <Text style={[styles.badgeText, { color: colors.success }]}>
                ₹{fmt(received)}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  body: { flex: 1, padding: 16, gap: 8 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  name: { fontSize: 17, fontFamily: "Inter_600SemiBold", flex: 1 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  meta: { fontSize: 13, fontFamily: "Inter_400Regular" },
  statsRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontSize: 12, fontFamily: "Inter_500Medium" },
});
