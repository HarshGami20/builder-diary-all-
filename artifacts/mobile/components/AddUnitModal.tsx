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
  projectId: string;
  onClose: () => void;
}

export default function AddUnitModal({ visible, projectId, onClose }: Props) {
  const colors = useColors();
  const { addUnit } = useApp();
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [saving, setSaving] = useState(false);

  function reset() {
    setTitle("");
    setPrice("");
  }

  async function handleSave() {
    if (!title.trim()) return;
    setSaving(true);
    try {
      await addUnit({ projectId, title: title.trim(), price: parseFloat(price) || 0 });
      reset();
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
          <TouchableOpacity onPress={() => { reset(); onClose(); }} style={styles.cancelBtn}>
            <Text style={[styles.cancel, { color: colors.mutedForeground }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.foreground }]}>Add Unit</Text>
          <TouchableOpacity
            onPress={handleSave}
            disabled={!valid || saving}
            style={[styles.saveBtn, { backgroundColor: valid ? colors.primary : colors.muted }]}
          >
            <Text style={[styles.saveText, { color: valid ? colors.primaryForeground : colors.mutedForeground }]}>
              {saving ? "..." : "Add"}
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
});
