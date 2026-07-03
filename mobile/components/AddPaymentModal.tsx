import { Camera, CircleCheck } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useState } from "react";
import {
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
import { useColors } from "@/hooks/useColors";
import type { Payment, PaymentMethod } from "@/types";
import { PAYMENT_METHODS } from "@/types";
import { isoToday } from "@/utils/date";
import { amountInWords } from "@/utils/numberToWords";

interface Props {
  visible: boolean;
  unitId: string;
  editPayment?: Payment;
  onClose: () => void;
}

export default function AddPaymentModal({ visible, unitId, editPayment, onClose }: Props) {
  const colors = useColors();
  const { t } = useLanguage();
  const { addPayment, updatePayment } = useApp();
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(isoToday());
  const [method, setMethod] = useState<PaymentMethod>("Cash");
  const [note, setNote] = useState("");
  const [proofUri, setProofUri] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const isEditing = !!editPayment;

  useEffect(() => {
    if (visible) {
      if (editPayment) {
        setAmount(String(editPayment.amount));
        setDate(editPayment.date);
        setMethod(editPayment.method ?? "Cash");
        setNote(editPayment.note ?? "");
        setProofUri(editPayment.proofUri);
      } else {
        setAmount("");
        setDate(isoToday());
        setMethod("Cash");
        setNote("");
        setProofUri(undefined);
      }
    }
  }, [visible, editPayment]);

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
    if (!amount) return;
    setSaving(true);
    try {
      const payload = {
        amount: parseFloat(amount) || 0,
        date,
        method,
        note: note.trim() || undefined,
        proofUri,
      };
      if (isEditing && editPayment) {
        await updatePayment(editPayment.id, payload);
      } else {
        await addPayment({ unitId, ...payload });
      }
      onClose();
    } finally {
      setSaving(false);
    }
  }

  const valid = amount.length > 0;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
          <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
            <Text style={[styles.cancel, { color: colors.mutedForeground }]}>{t("cancel")}</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.foreground }]}>{isEditing ? t("editPayment") : t("recordPayment")}</Text>
          <TouchableOpacity
            onPress={handleSave}
            disabled={!valid || saving}
            style={[styles.saveBtn, { backgroundColor: valid ? colors.success : colors.muted }]}
          >
            <Text style={[styles.saveText, { color: valid ? colors.successForeground : colors.mutedForeground }]}>
              {saving ? "..." : isEditing ? t("save") : t("record")}
            </Text>
          </TouchableOpacity>
        </View>
        <KeyboardAwareScrollViewCompat
          style={{ backgroundColor: colors.background }}
          contentContainerStyle={styles.form}
          bottomOffset={24}
        >
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("amountReceivedLabel")}</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={amount}
              onChangeText={setAmount}
              placeholder="e.g. 500000"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="decimal-pad"
              autoFocus={!isEditing}
            />
            {amountInWords(amount) ? (
              <Text style={[styles.helper, { color: colors.mutedForeground }]} numberOfLines={2}>
                {amountInWords(amount)}
              </Text>
            ) : null}
          </View>
          <DateField label="Date" value={date} onChange={setDate} />
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("paymentViaLabel")}</Text>
            <View style={[styles.segmented, { backgroundColor: colors.input, borderColor: colors.border }]}>
              {PAYMENT_METHODS.map((m) => {
                const active = method === m;
                return (
                  <TouchableOpacity
                    key={m}
                    onPress={() => setMethod(m)}
                    style={[
                      styles.segment,
                      active && { backgroundColor: colors.primary },
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        { color: active ? "#fff" : colors.mutedForeground },
                      ]}
                    >
                      {m}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("noteLabel")}</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={note}
              onChangeText={setNote}
              placeholder="e.g. First instalment"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
          <TouchableOpacity
            onPress={pickProof}
            style={[styles.attachBtn, { borderColor: proofUri ? colors.success : colors.border, backgroundColor: colors.muted }]}
          >
            {proofUri ? <CircleCheck size={18} color={colors.success} /> : <Camera size={18} color={colors.mutedForeground} />}
            <Text style={[styles.attachText, { color: proofUri ? colors.success : colors.mutedForeground }]}>
              {proofUri ? t("proofPhotoAttached") : t("attachPaymentProof")}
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
  form: { padding: 20, paddingBottom: Platform.OS === "web" ? 60 : 120, gap: 0 },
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
