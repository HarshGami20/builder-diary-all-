import { CircleCheck, ImagePlus } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  Platform,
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
import type { Investor } from "@/types";
import { isoToday } from "@/utils/date";
import { amountInWords } from "@/utils/numberToWords";

interface Props {
  visible: boolean;
  projectId: string;
  editInvestor?: Investor;
  onClose: () => void;
}

export default function AddInvestorModal({ visible, projectId, editInvestor, onClose }: Props) {
  const colors = useColors();
  const { t } = useLanguage();
  const { addInvestor, updateInvestor, investors } = useApp();
  const { isLicensed, freeLimits } = useLicense();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(isoToday());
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
        setDate(isoToday());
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
    if (!isEditing && !isLicensed && investors.length >= freeLimits.investors) {
      Alert.alert(
        "Free Limit Reached",
        `Free version allows ${freeLimits.investors} investors total. Activate a license key in Settings to add unlimited investors.`,
        [{ text: "OK" }]
      );
      return;
    }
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
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
          <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
            <Text style={[styles.cancel, { color: colors.mutedForeground }]}>{t("cancel")}</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.foreground }]}>{isEditing ? t("editInvestor") : t("addInvestor")}</Text>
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
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("investorNameLabel")}</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Rajan Mehta"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("amountInvestedLabel")}</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={amount}
              onChangeText={setAmount}
              placeholder="e.g. 1000000"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="decimal-pad"
            />
            {amountInWords(amount) ? (
              <Text style={[styles.helper, { color: colors.mutedForeground }]} numberOfLines={2}>
                {amountInWords(amount)}
              </Text>
            ) : null}
          </View>
          <DateField label="Date" value={date} onChange={setDate} />
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("noteLabel")}</Text>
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
            {proofUri ? <CircleCheck size={18} color={colors.success} /> : <ImagePlus size={18} color={colors.mutedForeground} />}
            <Text style={[styles.attachText, { color: proofUri ? colors.success : colors.mutedForeground }]}>
              {proofUri ? t("proofAttached") : t("attachProofPhoto")}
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
  helper: { fontSize: 12, fontFamily: "Inter_500Medium", marginTop: 6, fontStyle: "italic" },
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
