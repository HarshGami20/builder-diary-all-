import React, { useEffect, useState } from "react";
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
import type { Unit, UnitStatus } from "@/types";

interface Props {
  visible: boolean;
  projectId: string;
  editUnit?: Unit;
  onClose: () => void;
}

export default function AddUnitModal({ visible, projectId, editUnit, onClose }: Props) {
  const colors = useColors();
  const { addUnit, updateUnit } = useApp();
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState<UnitStatus>("unsold");
  const [saving, setSaving] = useState(false);

  const isEditing = !!editUnit;

  useEffect(() => {
    if (visible) {
      if (editUnit) {
        setTitle(editUnit.title);
        setPrice(editUnit.price > 0 ? String(editUnit.price) : "");
        setStatus(editUnit.status ?? "unsold");
      } else {
        setTitle("");
        setPrice("");
        setStatus("unsold");
      }
    }
  }, [visible, editUnit]);

  async function handleSave() {
    if (!title.trim()) return;
    setSaving(true);
    try {
      if (isEditing && editUnit) {
        await updateUnit(editUnit.id, { title: title.trim(), price: parseFloat(price) || 0, status });
      } else {
        await addUnit({ projectId, title: title.trim(), price: parseFloat(price) || 0, status });
      }
      onClose();
    } finally {
      setSaving(false);
    }
  }

  const valid = title.trim().length > 0;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
          <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
            <Text style={[styles.cancel, { color: colors.mutedForeground }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.foreground }]}>{isEditing ? "Edit Unit" : "Add Unit"}</Text>
          <TouchableOpacity
            onPress={handleSave}
            disabled={!valid || saving}
            style={[styles.saveBtn, { backgroundColor: valid ? colors.primary : colors.muted }]}
          >
            <Text style={[styles.saveText, { color: valid ? colors.primaryForeground : colors.mutedForeground }]}>
              {saving ? "..." : isEditing ? "Save" : "Add"}
            </Text>
          </TouchableOpacity>
        </View>
        <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.form}>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Unit Title</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Unit A-101"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Price (₹)</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={price}
              onChangeText={setPrice}
              placeholder="e.g. 5000000"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="decimal-pad"
            />
          </View>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Status</Text>
            <View style={[styles.segmented, { backgroundColor: colors.input, borderColor: colors.border }]}>
              {(["unsold", "sold"] as UnitStatus[]).map((s) => {
                const active = status === s;
                return (
                  <TouchableOpacity
                    key={s}
                    onPress={() => setStatus(s)}
                    style={[
                      styles.segment,
                      active && {
                        backgroundColor: s === "sold" ? colors.success : colors.primary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        { color: active ? "#fff" : colors.mutedForeground },
                      ]}
                    >
                      {s === "sold" ? "Sold" : "Unsold"}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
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
  segmented: {
    flexDirection: "row",
    borderRadius: 10,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 7,
    alignItems: "center",
  },
  segmentText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
