import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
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
import type { Investor } from "@/types";

interface Props {
  visible: boolean;
  projectId: string;
  editInvestor?: Investor;
  onClose: () => void;
}

export default function AddInvestorModal({ visible, projectId, editInvestor, onClose }: Props) {
  const colors = useColors();
  const { addInvestor, updateInvestor } = useApp();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [note, setNote] = useState("");
  const [proofUri, setProofUri] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const isEditing = !!editInvestor;

  useEffect(() => {
    if (visible) {
      if (editInvestor) {
        setName(editInvestor.name);
        setAmount(String(editInvestor.amount));
        setDate(editInvestor.date);
        setNote(editInvestor.note ?? "");
        setProofUri(editInvestor.proofUri);
      } else {
        setName("");
        setAmount("");
        setDate(new Date().toISOString().split("T")[0]);
        setNote("");
        setProofUri(undefined);
      }
    }
  }, [visible, editInvestor]);

  async function pickProof() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setProofUri(result.assets[0].uri);
    }
  }

  async function handleSave() {
    if (!name.trim() || !amount) return;
    setSaving(true);
    try {
      if (isEditing && editInvestor) {
        await updateInvestor(editInvestor.id, {
          name: name.trim(),
          amount: parseFloat(amount) || 0,
          date,
          note: note.trim() || undefined,
          proofUri,
        });
      } else {
        await addInvestor({
          projectId,
          name: name.trim(),
          amount: parseFloat(amount) || 0,
          date,
          note: note.trim() || undefined,
          proofUri,
        });
      }
      onClose();
    } finally {
      setSaving(false);
    }
  }

  const valid = name.trim().length > 0 && amount.length > 0;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
          <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
            <Text style={[styles.cancel, { color: colors.mutedForeground }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.foreground }]}>{isEditing ? "Edit Investor" : "Add Investor"}</Text>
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
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Investor Name</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Rajan Mehta"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Amount Invested (₹)</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={amount}
              onChangeText={setAmount}
              placeholder="e.g. 1000000"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="decimal-pad"
            />
          </View>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Date (YYYY-MM-DD)</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={date}
              onChangeText={setDate}
              placeholder="2024-01-15"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Note (optional)</Text>
            <TextInput
              style={[styles.input, styles.textarea, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={note}
              onChangeText={setNote}
              placeholder="Any remarks..."
              placeholderTextColor={colors.mutedForeground}
              multiline
              numberOfLines={3}
            />
          </View>
          <TouchableOpacity
            onPress={pickProof}
            style={[styles.attachBtn, { borderColor: colors.border, backgroundColor: colors.muted }]}
          >
            <Feather name={proofUri ? "check-circle" : "image"} size={18} color={proofUri ? colors.success : colors.mutedForeground} />
            <Text style={[styles.attachText, { color: proofUri ? colors.success : colors.mutedForeground }]}>
              {proofUri ? "Proof attached" : "Attach proof photo"}
            </Text>
          </TouchableOpacity>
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
  textarea: { minHeight: 80, textAlignVertical: "top" },
  attachBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 10,
    padding: 14,
  },
  attachText: { fontSize: 15, fontFamily: "Inter_400Regular" },
});
