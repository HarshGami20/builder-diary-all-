import { CircleCheck, Paperclip } from "lucide-react-native";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useState } from "react";
import {
  ActionSheetIOS,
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
import type { Expense } from "@/types";
import { isoToday } from "@/utils/date";
import { amountInWords } from "@/utils/numberToWords";

const CATEGORIES = [
  "Materials",
  "Labor",
  "Equipment",
  "Legal",
  "Marketing",
  "Administrative",
  "Utilities",
  "Other",
];

interface Props {
  visible: boolean;
  projectId: string;
  editExpense?: Expense;
  onClose: () => void;
}

export default function AddExpenseModal({ visible, projectId, editExpense, onClose }: Props) {
  const colors = useColors();
  const { t } = useLanguage();
  const { addExpense, updateExpense, expenses } = useApp();
  const { isLicensed, freeLimits } = useLicense();
  const [expTitle, setExpTitle] = useState("");
  const [category, setCategory] = useState("Materials");
  const [date, setDate] = useState(isoToday());
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [documentUri, setDocumentUri] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const isEditing = !!editExpense;

  useEffect(() => {
    if (visible) {
      if (editExpense) {
        setExpTitle(editExpense.title);
        setCategory(editExpense.category);
        setDate(editExpense.date);
        setAmount(String(editExpense.amount));
        setNote(editExpense.note ?? "");
        setDocumentUri(editExpense.documentUri);
      } else {
        setExpTitle("");
        setCategory("Materials");
        setDate(isoToday());
        setAmount("");
        setNote("");
        setDocumentUri(undefined);
      }
    }
  }, [visible, editExpense]);

  async function pickDocument() {
    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        { options: ["Cancel", "Photo Library", "Files"], cancelButtonIndex: 0 },
        async (idx) => {
          if (idx === 1) await pickImage();
          if (idx === 2) await pickFile();
        }
      );
    } else {
      Alert.alert("Attach Document", "Choose source", [
        { text: "Photo Library", onPress: pickImage },
        { text: "Files", onPress: pickFile },
        { text: "Cancel", style: "cancel" },
      ]);
    }
  }

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setDocumentUri(result.assets[0].uri);
    }
  }

  async function pickFile() {
    const result = await DocumentPicker.getDocumentAsync({ type: "*/*" });
    if (!result.canceled && result.assets[0]) {
      setDocumentUri(result.assets[0].uri);
    }
  }

  async function handleSave() {
    if (!expTitle.trim() || !amount) return;
    if (!isEditing && !isLicensed && expenses.length >= freeLimits.expenses) {
      Alert.alert(
        "Free Limit Reached",
        `Free version allows ${freeLimits.expenses} expenses total. Activate a license key in Settings to add unlimited expenses.`,
        [{ text: "OK" }]
      );
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: expTitle.trim(),
        category,
        date,
        amount: parseFloat(amount) || 0,
        note: note.trim() || undefined,
        documentUri,
      };
      if (isEditing && editExpense) {
        await updateExpense(editExpense.id, payload);
      } else {
        await addExpense({ projectId, ...payload });
      }
      onClose();
    } finally {
      setSaving(false);
    }
  }

  const valid = expTitle.trim().length > 0 && amount.length > 0;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
          <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
            <Text style={[styles.cancel, { color: colors.mutedForeground }]}>{t("cancel")}</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.foreground }]}>{isEditing ? t("editExpense") : t("addExpense")}</Text>
          <TouchableOpacity
            onPress={handleSave}
            disabled={!valid || saving}
            style={[styles.saveBtn, { backgroundColor: valid ? colors.primary : colors.muted }]}
          >
            <Text style={[styles.saveText, { color: valid ? colors.primaryForeground : colors.mutedForeground }]}>
              {saving ? "..." : isEditing ? t("save") : t("add")}
            </Text>
          </TouchableOpacity>
        </View>
        <KeyboardAwareScrollViewCompat
          style={{ backgroundColor: colors.background }}
          contentContainerStyle={styles.form}
          bottomOffset={24}
        >
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("titleLabel")}</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={expTitle}
              onChangeText={setExpTitle}
              placeholder="e.g. Cement purchase"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("categoryLabel")}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, paddingRight: 40 }}>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setCategory(cat)}
                    activeOpacity={0.7}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: category === cat ? colors.primary : colors.muted,
                        borderColor: category === cat ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: category === cat ? colors.primaryForeground : colors.mutedForeground }]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
          <DateField label="Date" value={date} onChange={setDate} />
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("amountLabel")}</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={amount}
              onChangeText={setAmount}
              placeholder="e.g. 25000"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="decimal-pad"
            />
            {amountInWords(amount) ? (
              <Text style={[styles.helper, { color: colors.mutedForeground }]} numberOfLines={2}>
                {amountInWords(amount)}
              </Text>
            ) : null}
          </View>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("notesLabel")}</Text>
            <TextInput
              style={[styles.input, styles.textarea, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={note}
              onChangeText={setNote}
              placeholder="Any remarks about this expense..."
              placeholderTextColor={colors.mutedForeground}
              multiline
              numberOfLines={3}
            />
          </View>
          <TouchableOpacity
            onPress={pickDocument}
            style={[styles.attachBtn, { borderColor: colors.border, backgroundColor: colors.muted }]}
          >
            {documentUri ? <CircleCheck size={18} color={colors.success} /> : <Paperclip size={18} color={colors.mutedForeground} />}
            <Text style={[styles.attachText, { color: documentUri ? colors.success : colors.mutedForeground }]}>
              {documentUri ? t("documentAttached") : t("attachDocument")}
            </Text>
          </TouchableOpacity>
        </KeyboardAwareScrollViewCompat>
      </View>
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
  form: { padding: 20, paddingBottom: Platform.OS === "web" ? 60 : 140, gap: 0 },
  field: { marginBottom: 20 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 8 },
  helper: { fontSize: 12, fontFamily: "Inter_500Medium", marginTop: 6, fontStyle: "italic" },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
  textarea: { minHeight: 80, textAlignVertical: "top" },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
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
