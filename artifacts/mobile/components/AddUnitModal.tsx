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
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { useLicense } from "@/context/LicenseContext";
import { useColors } from "@/hooks/useColors";
import type { Unit, UnitStatus } from "@/types";
import { amountInWords, isValidPhone } from "@/utils/numberToWords";

interface Props {
  visible: boolean;
  projectId: string;
  editUnit?: Unit;
  onClose: () => void;
}

export default function AddUnitModal({ visible, projectId, editUnit, onClose }: Props) {
  const colors = useColors();
  const { t } = useLanguage();
  const { addUnit, updateUnit, units } = useApp();
  const { isLicensed, freeLimits } = useLicense();
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState<UnitStatus>("unsold");
  const [customerName, setCustomerName] = useState("");
  const [customerNumber, setCustomerNumber] = useState("");
  const [customerRef, setCustomerRef] = useState("");
  const [saving, setSaving] = useState(false);

  const isEditing = !!editUnit;

  useEffect(() => {
    if (visible) {
      if (editUnit) {
        setTitle(editUnit.title);
        setPrice(editUnit.price > 0 ? String(editUnit.price) : "");
        setStatus(editUnit.status ?? "unsold");
        setCustomerName(editUnit.customerName ?? "");
        setCustomerNumber(editUnit.customerNumber ?? "");
        setCustomerRef(editUnit.customerRef ?? "");
      } else {
        setTitle("");
        setPrice("");
        setStatus("unsold");
        setCustomerName("");
        setCustomerNumber("");
        setCustomerRef("");
      }
    }
  }, [visible, editUnit]);

  const phoneOk = !customerNumber.trim() || isValidPhone(customerNumber);

  async function handleSave() {
    if (!title.trim()) return;
    if (!phoneOk) return;
    if (!isEditing && !isLicensed && units.length >= freeLimits.units) {
      Alert.alert(
        t("freeLimitReached"),
        `Free version allows ${freeLimits.units} units total. Activate a license key in Settings to add unlimited units.`,
        [{ text: "OK" }]
      );
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        price: parseFloat(price) || 0,
        status,
        customerName: customerName.trim() || undefined,
        customerNumber: customerNumber.trim() || undefined,
        customerRef: customerRef.trim() || undefined,
      };
      if (isEditing && editUnit) {
        await updateUnit(editUnit.id, payload);
      } else {
        await addUnit({ projectId, ...payload });
      }
      onClose();
    } finally {
      setSaving(false);
    }
  }

  const valid = title.trim().length > 0 && phoneOk;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
          <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
            <Text style={[styles.cancel, { color: colors.mutedForeground }]}>{t("cancel")}</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.foreground }]}>{isEditing ? t("editUnit") : t("addUnit")}</Text>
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
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("unitTitleLabel")}</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Unit A-101"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("priceLabel")}</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={price}
              onChangeText={setPrice}
              placeholder="e.g. 5000000"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="decimal-pad"
            />
            {amountInWords(price) ? (
              <Text style={[styles.helper, { color: colors.mutedForeground }]} numberOfLines={2}>
                {amountInWords(price)}
              </Text>
            ) : null}
          </View>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("statusLabel")}</Text>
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
                      {s === "sold" ? t("soldLabel2") : t("unsoldLabel2")}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <Text style={[styles.sectionHeader, { color: colors.foreground }]}>{t("customerDetails")}</Text>
          <Text style={[styles.sectionHint, { color: colors.mutedForeground }]}>
            {t("customerDetailsHint")}
          </Text>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("customerNameLabel")}</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={customerName}
              onChangeText={setCustomerName}
              placeholder="e.g. Priya Sharma"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("customerNumberLabel")}</Text>
            <TextInput
              style={[
                styles.input,
                {
                  color: colors.foreground,
                  backgroundColor: colors.input,
                  borderColor: !phoneOk ? colors.destructive : colors.border,
                },
              ]}
              value={customerNumber}
              onChangeText={setCustomerNumber}
              placeholder="e.g. +91 98765 43210"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="phone-pad"
            />
            {!phoneOk ? (
              <Text style={[styles.helper, { color: colors.destructive }]}>
                {t("invalidPhone")}
              </Text>
            ) : null}
          </View>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("referenceLabel")}</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={customerRef}
              onChangeText={setCustomerRef}
              placeholder="e.g. Agreement no. / referrer"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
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
  sectionHeader: { fontSize: 15, fontFamily: "Inter_700Bold", marginTop: 4, marginBottom: 4 },
  sectionHint: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 16 },
});
