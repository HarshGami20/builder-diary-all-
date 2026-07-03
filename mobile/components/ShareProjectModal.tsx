import { UserPlus, X } from "lucide-react-native";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useLanguage } from "@/context/LanguageContext";
import { useSync } from "@/context/SyncContext";
import { useColors } from "@/hooks/useColors";

interface Props {
  visible: boolean;
  projectId: string;
  projectName: string;
  onClose: () => void;
}

export default function ShareProjectModal({ visible, projectId, projectName, onClose }: Props) {
  const colors = useColors();
  const { t } = useLanguage();
  const { shareProject } = useSync();
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"EDITOR" | "VIEWER">("EDITOR");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleShare() {
    setLoading(true);
    setMessage("");
    const res = await shareProject(projectId, phone, role);
    setLoading(false);
    setMessage(res.message);
    if (res.success) {
      setPhone("");
      setTimeout(onClose, 1200);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.header}>
            <UserPlus size={22} color={colors.primary} />
            <Text style={[styles.title, { color: colors.text }]}>{t("shareProject")}</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={22} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {t("shareProjectDesc")}
          </Text>
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]}
            placeholder={t("phonePlaceholder")}
            placeholderTextColor={colors.mutedForeground}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
          <View style={styles.roleRow}>
            {(["EDITOR", "VIEWER"] as const).map((r) => (
              <TouchableOpacity
                key={r}
                style={[
                  styles.roleBtn,
                  { borderColor: colors.border },
                  role === r && { backgroundColor: colors.primary, borderColor: colors.primary },
                ]}
                onPress={() => setRole(r)}
              >
                <Text style={{ color: role === r ? "#fff" : colors.text, fontFamily: "Inter_500Medium" }}>
                  {r === "EDITOR" ? t("canEdit") : t("viewOnly")}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {message ? (
            <Text style={[styles.message, { color: message.includes("success") ? "#16a34a" : "#ef4444" }]}>
              {message}
            </Text>
          ) : null}
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: colors.primary }]}
            onPress={handleShare}
            disabled={loading || phone.replace(/\D/g, "").length < 10}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>{t("share")}</Text>}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  card: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, gap: 14 },
  header: { flexDirection: "row", alignItems: "center", gap: 10 },
  title: { flex: 1, fontSize: 18, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 },
  input: { borderWidth: 1, borderRadius: 12, height: 48, paddingHorizontal: 14, fontSize: 16, fontFamily: "Inter_500Medium" },
  roleRow: { flexDirection: "row", gap: 10 },
  roleBtn: { flex: 1, height: 40, borderRadius: 10, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  message: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  btn: { height: 48, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  btnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
