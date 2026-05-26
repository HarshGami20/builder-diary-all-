import { Feather } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { dateToISO, isoToDate, isoToDDMMYYYY } from "@/utils/date";

interface Props {
  label: string;
  value: string;
  onChange: (iso: string) => void;
}

export default function DateField({ label, value, onChange }: Props) {
  const colors = useColors();
  const [show, setShow] = useState(false);
  const display = value ? isoToDDMMYYYY(value) : "Select date";

  if (Platform.OS === "web") {
    return (
      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
        <View
          style={[
            styles.webWrap,
            { backgroundColor: colors.input, borderColor: colors.border },
          ]}
        >
          <Feather name="calendar" size={16} color={colors.mutedForeground} />
          <input
            type="date"
            value={value || ""}
            onChange={(e: { target: { value: string } }) => onChange(e.target.value)}
            style={{
              flex: 1,
              border: "none",
              outline: "none",
              background: "transparent",
              fontSize: 16,
              fontFamily: "Inter_400Regular",
              color: colors.foreground,
              padding: 0,
            }}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
      <TouchableOpacity
        onPress={() => setShow(true)}
        style={[
          styles.touchable,
          { backgroundColor: colors.input, borderColor: colors.border },
        ]}
        activeOpacity={0.7}
      >
        <Feather name="calendar" size={16} color={colors.mutedForeground} />
        <Text style={[styles.text, { color: value ? colors.foreground : colors.mutedForeground }]}>
          {display}
        </Text>
      </TouchableOpacity>
      {show && (
        <DateTimePicker
          value={isoToDate(value)}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(_event, selected) => {
            setShow(Platform.OS === "ios");
            if (selected) {
              onChange(dateToISO(selected));
            }
          }}
        />
      )}
      {Platform.OS === "ios" && show && (
        <TouchableOpacity
          onPress={() => setShow(false)}
          style={[styles.doneBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.doneText}>Done</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { marginBottom: 20 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 8 },
  touchable: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  text: { fontSize: 16, fontFamily: "Inter_400Regular" },
  webWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  doneBtn: { alignSelf: "flex-end", paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, marginTop: 8 },
  doneText: { color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 14 },
});
