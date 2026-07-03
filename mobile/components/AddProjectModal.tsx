import React, { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import DateField from "@/components/DateField";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { useLicense } from "@/context/LicenseContext";
import { useColors } from "@/hooks/useColors";
import { PROJECT_TYPES, type Project, type ProjectType } from "@/types";
import { isoToday } from "@/utils/date";

interface Props {
  visible: boolean;
  onClose: () => void;
  onCreated?: (id: string) => void;
  onUpdated?: () => void;
  editProject?: Project;
}

export default function AddProjectModal({ visible, onClose, onCreated, onUpdated, editProject }: Props) {
  const colors = useColors();
  const { t } = useLanguage();
  const { addProject, updateProject, projects } = useApp();
  const { isLicensed, freeLimits } = useLicense();
  const [name, setName] = useState("");
  const [numUnits, setNumUnits] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState(isoToday());
  const [projectType, setProjectType] = useState<ProjectType | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  const isEditing = !!editProject;

  useEffect(() => {
    if (visible && editProject) {
      setName(editProject.name);
      setNumUnits(String(editProject.numUnits));
      setLocation(editProject.location);
      setStartDate(editProject.startDate);
      setProjectType(editProject.projectType);
    } else if (!visible) {
      reset();
    }
  }, [visible, editProject]);

  function reset() {
    setName("");
    setNumUnits("");
    setLocation("");
    setStartDate(isoToday());
    setProjectType(undefined);
  }

  async function handleSave() {
    if (!name.trim() || !numUnits || !location.trim()) return;
    if (!isEditing && !isLicensed && projects.length >= freeLimits.projects) {
      Alert.alert(
        t("freeLimitReached"),
        `Free version allows ${freeLimits.projects} project. Activate a license key in Settings to add unlimited projects.`,
        [{ text: "OK" }]
      );
      return;
    }
    setSaving(true);
    try {
      if (isEditing) {
        await updateProject(editProject.id, {
          name: name.trim(),
          numUnits: parseInt(numUnits, 10) || 0,
          location: location.trim(),
          startDate,
          projectType,
        });
        onUpdated?.();
        onClose();
      } else {
        const p = await addProject({
          name: name.trim(),
          numUnits: parseInt(numUnits, 10) || 0,
          location: location.trim(),
          startDate,
          projectType,
        });
        reset();
        onCreated?.(p.id);
      }
    } finally {
      setSaving(false);
    }
  }

  const valid = name.trim().length > 0 && numUnits.length > 0 && location.trim().length > 0;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
          <TouchableOpacity onPress={() => { reset(); onClose(); }} style={styles.cancelBtn}>
            <Text style={[styles.cancel, { color: colors.mutedForeground }]}>{t("cancel")}</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.foreground }]}>
            {isEditing ? t("editProject") : t("newProjectTitle")}
          </Text>
          <TouchableOpacity
            onPress={handleSave}
            disabled={!valid || saving}
            style={[styles.saveBtn, { backgroundColor: valid ? colors.primary : colors.muted }]}
          >
            <Text style={[styles.saveText, { color: valid ? colors.primaryForeground : colors.mutedForeground }]}>
              {saving ? t("saving") : t("save")}
            </Text>
          </TouchableOpacity>
        </View>
        <KeyboardAwareScrollViewCompat
          style={{ backgroundColor: colors.background }}
          contentContainerStyle={styles.form}
          bottomOffset={24}
        >
          <Field label={t("projectNameLabel")} colors={colors}>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Sunrise Residency"
              placeholderTextColor={colors.mutedForeground}
            />
          </Field>
          <Field label={t("numberOfUnitsLabel")} colors={colors}>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={numUnits}
              onChangeText={setNumUnits}
              placeholder="e.g. 24"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="number-pad"
            />
          </Field>
          <Field label={t("locationLabel")} colors={colors}>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={location}
              onChangeText={setLocation}
              placeholder="e.g. Bangalore, Karnataka"
              placeholderTextColor={colors.mutedForeground}
            />
          </Field>
          <DateField label={t("startDateLabel")} value={startDate} onChange={setStartDate} />
          <Field label={t("projectTypeLabel")} colors={colors}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {PROJECT_TYPES.map((type) => {
                const selected = projectType === type;
                return (
                  <TouchableOpacity
                    key={type}
                    onPress={() => setProjectType(selected ? undefined : type)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: selected ? colors.primary : colors.input,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: selected ? colors.primaryForeground : colors.foreground },
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Field>
        </KeyboardAwareScrollViewCompat>
      </View>
    </Modal>
  );
}

function Field({ label, children, colors }: { label: string; children: React.ReactNode; colors: ReturnType<typeof import("@/hooks/useColors").useColors> }) {
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    paddingTop: Platform.OS === "ios" ? 14 : 14,
  },
  cancel: { fontSize: 16, fontFamily: "Inter_400Regular" },
  cancelBtn: { minWidth: 70 },
  title: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  saveBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, minWidth: 70, alignItems: "center" },
  saveText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  form: { padding: 20, paddingBottom: Platform.OS === "web" ? 60 : 120, gap: 0 },
  field: { marginBottom: 20 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
  chipRow: { flexDirection: "row", gap: 8, paddingVertical: 2 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: { fontSize: 14, fontFamily: "Inter_500Medium" },
});
