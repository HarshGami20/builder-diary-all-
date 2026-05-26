import { ArrowLeft, Database, Phone, Server, Shield } from "lucide-react-native";
import { useRouter } from "expo-router";
import React from "react";
import {
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLanguage } from "@/context/LanguageContext";
import { useColors } from "@/hooks/useColors";

export default function InfoScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const contactNo = t("contactNumber");

  function handleCall() {
    Linking.openURL(`tel:${contactNo.replace(/\s/g, "")}`);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t("infoPage")}</Text>
          <View style={{ width: 36 }} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 32 + (Platform.OS === "web" ? 34 : 0) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Card 1 — Local storage */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.iconWrap, { backgroundColor: "#EFF6FF" }]}>
            <Database size={26} color={colors.primary} />
          </View>
          <View style={styles.cardBody}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>
              {t("infoPrivacyTitle")}
            </Text>
            <Text style={[styles.cardDesc, { color: colors.mutedForeground }]}>
              {t("infoPrivacyDesc")}
            </Text>
          </View>
        </View>

        {/* Card 2 — No server */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.iconWrap, { backgroundColor: "#F0FFF4" }]}>
            <Shield size={26} color="#16A34A" />
          </View>
          <View style={styles.cardBody}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>
              {t("infoServerTitle")}
            </Text>
            <Text style={[styles.cardDesc, { color: colors.mutedForeground }]}>
              {t("infoServerDesc")}
            </Text>
          </View>
        </View>

        {/* Card 3 — License per device */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.iconWrap, { backgroundColor: "#FEF9EE" }]}>
            <Server size={26} color="#C9A84C" />
          </View>
          <View style={styles.cardBody}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>
              {t("infoLicenseTitle")}
            </Text>
            <Text style={[styles.cardDesc, { color: colors.mutedForeground }]}>
              {t("infoLicenseDesc")}
            </Text>
            <TouchableOpacity
              onPress={handleCall}
              style={[styles.contactBtn, { backgroundColor: colors.secondary }]}
              activeOpacity={0.75}
            >
              <Phone size={16} color={colors.primary} />
              <Text style={[styles.contactText, { color: colors.primary }]}>{contactNo}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, fontSize: 17, fontFamily: "Inter_600SemiBold" },
  scroll: { padding: 20, gap: 14 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 18,
    flexDirection: "row",
    gap: 14,
    alignItems: "flex-start",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  cardBody: { flex: 1, gap: 6 },
  cardTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", lineHeight: 22 },
  cardDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  contactBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    alignSelf: "flex-start",
  },
  contactText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
