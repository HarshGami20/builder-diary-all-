import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Image,
  Linking,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface Props {
  uri: string | null;
  visible: boolean;
  onClose: () => void;
}

function isImageUri(uri: string): boolean {
  if (uri.startsWith("data:image")) return true;
  const clean = uri.split("?")[0].toLowerCase();
  return /\.(png|jpe?g|gif|webp|heic|heif|bmp)$/.test(clean);
}

export default function AttachmentViewer({ uri, visible, onClose }: Props) {
  const image = uri ? isImageUri(uri) : false;
  return (
    <Modal visible={visible && !!uri} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.closeBtn} onPress={onClose} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Feather name="x" size={26} color="#fff" />
        </TouchableOpacity>
        {uri && image ? (
          <Image source={{ uri }} style={styles.image} resizeMode="contain" />
        ) : uri ? (
          <View style={styles.docCard}>
            <Feather name="file-text" size={48} color="#fff" />
            <Text style={styles.docText}>Document attached</Text>
            <TouchableOpacity
              style={styles.openBtn}
              onPress={() => {
                Linking.openURL(uri).catch(() => {});
              }}
            >
              <Text style={styles.openText}>Open externally</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.92)", alignItems: "center", justifyContent: "center" },
  closeBtn: {
    position: "absolute",
    top: 48,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  image: { width: "100%", height: "100%" },
  docCard: { alignItems: "center", gap: 14, padding: 32 },
  docText: { color: "#fff", fontSize: 16, fontFamily: "Inter_500Medium" },
  openBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 24, backgroundColor: "rgba(255,255,255,0.2)" },
  openText: { color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 14 },
});
