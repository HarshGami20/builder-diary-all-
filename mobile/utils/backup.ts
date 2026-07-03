import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";
import type { ExportPayload, ProjectExportPayload } from "@/context/AppContext";

function timestamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
}

function safeName(name: string): string {
  return name.replace(/[^a-zA-Z0-9]/g, "_").substring(0, 30);
}

export async function exportBackup(payload: ExportPayload): Promise<{ shared: boolean; path?: string }> {
  const json = JSON.stringify(payload, null, 2);
  const filename = `buildledger_backup_${timestamp()}.json`;

  if (Platform.OS === "web") {
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return { shared: true };
  }

  const file = new File(Paths.cache, filename);
  if (file.exists) {
    file.delete();
  }
  file.create();
  file.write(json);

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(file.uri, {
      mimeType: "application/json",
      dialogTitle: "Save BuildLedger backup",
      UTI: "public.json",
    });
    return { shared: true, path: file.uri };
  }
  return { shared: false, path: file.uri };
}

export async function pickAndReadBackup(): Promise<ExportPayload | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ["application/json", "*/*"],
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (result.canceled) return null;
  const asset = result.assets?.[0];
  if (!asset?.uri) return null;

  let text: string;
  if (Platform.OS === "web") {
    const res = await fetch(asset.uri);
    text = await res.text();
  } else {
    const file = new File(asset.uri);
    text = await file.text();
  }

  const parsed = JSON.parse(text) as ExportPayload;
  if (!parsed || typeof parsed !== "object" || parsed.version !== 1) {
    throw new Error("Not a valid BuildLedger backup");
  }
  return parsed;
}

export async function exportProjectBackup(
  payload: ProjectExportPayload,
  projectName: string
): Promise<{ shared: boolean; path?: string }> {
  const json = JSON.stringify(payload, null, 2);
  const filename = `project_${safeName(projectName)}_${timestamp()}.json`;

  if (Platform.OS === "web") {
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return { shared: true };
  }

  const file = new File(Paths.cache, filename);
  if (file.exists) {
    file.delete();
  }
  file.create();
  file.write(json);

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(file.uri, {
      mimeType: "application/json",
      dialogTitle: `Share ${projectName} data`,
      UTI: "public.json",
    });
    return { shared: true, path: file.uri };
  }
  return { shared: false, path: file.uri };
}

export async function pickAndReadProjectBackup(): Promise<ProjectExportPayload | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ["application/json", "*/*"],
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (result.canceled) return null;
  const asset = result.assets?.[0];
  if (!asset?.uri) return null;

  let text: string;
  if (Platform.OS === "web") {
    const res = await fetch(asset.uri);
    text = await res.text();
  } else {
    const file = new File(asset.uri);
    text = await file.text();
  }

  const parsed = JSON.parse(text) as ProjectExportPayload;
  if (!parsed || typeof parsed !== "object" || parsed.version !== 2 || parsed.type !== "project") {
    throw new Error("Not a valid project sync file. Use a file exported from the Share Project button.");
  }
  return parsed;
}
