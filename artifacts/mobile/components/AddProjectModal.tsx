import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface Props {
  visible: boolean;
  onClose: () => void;
  onCreated: (id: string) => void;
}

export default function AddProjectModal({ visible, onClose, onCreated }: Props) {
  const colors = useColors();
  const { addProject } = useApp();
  const [name, setName] = useState("");
  const [numUnits, setNumUnits] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [saving, setSaving] = useState(false);

  function reset() {
    setName("");
    setNumUnits("");
    setLocation("");
    setStartDate(new Date().toISOString().split("T")[0]);
  }

  async function handleSave() {
    if (!name.trim() || !numUnits || !location.trim()) return;
    setSaving(true);
    try {
      const p = await addProject({
        name: name.trim(),
        numUnits: parseInt(numUnits, 10) || 0,
        location: location.trim(),
        startDate,
      });
      reset();
      onCreated(p.id);
    } finally {
      setSaving(false);
    }
  }

  const valid = name.trim().length > 0 && numUnits.length > 0 && location.trim().length > 0;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
          <TouchableOpacity onPress={() => { reset(); onClose(); }} style={styles.cancelBtn}>
            <Text style={[styles.cancel, { color: colors.mutedForeground }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.foreground }]}>New Project</Text>
          <TouchableOpacity
            onPress={handleSave}
            disabled={!valid || saving}
            style={[styles.saveBtn, { backgroundColor: valid ? colors.primary : colors.muted }]}
          >
            <Text style={[styles.saveText, { color: valid ? colors.primaryForeground : colors.mutedForeground }]}>
              {saving ? "Saving..." : "Save"}
            </Text>
          </TouchableOpacity>
        </View>
        <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.form}>
          <Field label="Project Name" colors={colors}>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Sunrise Residency"
              placeholderTextColor={colors.mutedForeground}
            />
          </Field>
          <Field label="Number of Units" colors={colors}>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={numUnits}
              onChangeText={setNumUnits}
              placeholder="e.g. 24"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="number-pad"
            />
          </Field>
          <Field label="Location" colors={colors}>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={location}
              onChangeText={setLocation}
              placeholder="e.g. Bangalore, Karnataka"
              placeholderTextColor={colors.mutedForeground}
            />
          </Field>
          <Field label="Start Date (YYYY-MM-DD)" colors={colors}>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={startDate}
              onChangeText={setStartDate}
              placeholder="2024-01-15"
              placeholderTextColor={colors.mutedForeground}
            />
          </Field>
        </ScrollView>
      </KeyboardAvoidingView>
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
  form: { padding: 20, gap: 0 },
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
});
