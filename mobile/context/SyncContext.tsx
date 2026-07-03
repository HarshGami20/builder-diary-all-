import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useApp } from "@/context/AppContext";
import { useSession } from "@/context/SessionContext";
import { apiRequest } from "@/lib/api";
import type { Expense, Investor, Payment, Project, Unit } from "@/types";

const LAST_SYNC_KEY = "bd_last_sync";

interface SyncContextType {
  syncing: boolean;
  lastSyncedAt: string | null;
  syncError: string | null;
  syncNow: () => Promise<void>;
  shareProject: (projectId: string, phone: string, role?: "EDITOR" | "VIEWER") => Promise<{ success: boolean; message: string }>;
  pendingShares: PendingShare[];
  acceptShare: (memberId: string) => Promise<void>;
  refreshPendingShares: () => Promise<void>;
}

interface PendingShare {
  id: string;
  projectId: string;
  projectName: string;
  role: string;
}

const SyncContext = createContext<SyncContextType | null>(null);

function mergeById<T extends { id: string; updatedAt?: string; deletedAt?: string | null }>(
  current: T[],
  incoming: T[],
): T[] {
  const map = new Map(current.map((i) => [i.id, i]));
  for (const item of incoming) {
    if (item.deletedAt) {
      map.delete(item.id);
      continue;
    }
    const existing = map.get(item.id);
    if (!existing) {
      map.set(item.id, item);
    } else {
      const incomingNewer =
        !!item.updatedAt && (!existing.updatedAt || item.updatedAt >= existing.updatedAt);
      if (incomingNewer) map.set(item.id, item);
    }
  }
  return Array.from(map.values());
}

export function SyncProvider({ children }: { children: React.ReactNode }) {
  const { isLoggedIn, accessToken } = useSession();
  const {
    projects,
    units,
    payments,
    expenses,
    investors,
    applyServerSync,
    getSyncPayload,
  } = useApp();
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [pendingShares, setPendingShares] = useState<PendingShare[]>([]);
  const syncTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(LAST_SYNC_KEY).then((v) => {
      if (v) setLastSyncedAt(v);
    });
  }, []);

  const refreshPendingShares = useCallback(async () => {
    if (!isLoggedIn || !accessToken) return;
    try {
      const list = await apiRequest<PendingShare[]>("/share/pending", { token: accessToken });
      setPendingShares(list);
    } catch {
      /* offline */
    }
  }, [isLoggedIn, accessToken]);

  const syncNow = useCallback(async () => {
    if (!isLoggedIn || !accessToken) return;
    setSyncing(true);
    setSyncError(null);
    try {
      const payload = getSyncPayload();
      await apiRequest("/sync/push", {
        method: "POST",
        body: payload,
        token: accessToken,
      });

      const since = lastSyncedAt ?? new Date(0).toISOString();
      const pull = await apiRequest<{
        projects: (Project & { deletedAt?: string | null })[];
        units: (Unit & { deletedAt?: string | null })[];
        payments: (Payment & { deletedAt?: string | null })[];
        expenses: (Expense & { deletedAt?: string | null })[];
        investors: (Investor & { deletedAt?: string | null })[];
        deletions: { entityType: string; entityId: string }[];
        syncedAt: string;
      }>(`/sync/pull?since=${encodeURIComponent(since)}`, { token: accessToken });

      applyServerSync({
        projects: mergeById(projects, pull.projects),
        units: mergeById(units, pull.units),
        payments: mergeById(payments, pull.payments),
        expenses: mergeById(expenses, pull.expenses),
        investors: mergeById(investors, pull.investors),
        deletions: pull.deletions,
      });

      setLastSyncedAt(pull.syncedAt);
      await AsyncStorage.setItem(LAST_SYNC_KEY, pull.syncedAt);
      await refreshPendingShares();
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : "Sync failed");
    } finally {
      setSyncing(false);
    }
  }, [
    isLoggedIn,
    accessToken,
    getSyncPayload,
    lastSyncedAt,
    projects,
    units,
    payments,
    expenses,
    investors,
    applyServerSync,
    refreshPendingShares,
  ]);

  useEffect(() => {
    if (!isLoggedIn) return;
    void syncNow();
    syncTimer.current = setInterval(() => void syncNow(), 60_000);
    return () => {
      if (syncTimer.current) clearInterval(syncTimer.current);
    };
  }, [isLoggedIn]); // eslint-disable-line react-hooks/exhaustive-deps

  const shareProject = useCallback(
    async (projectId: string, phone: string, role: "EDITOR" | "VIEWER" = "EDITOR") => {
      if (!accessToken) return { success: false, message: "Please log in first" };
      try {
        await apiRequest(`/share/projects/${projectId}/share`, {
          method: "POST",
          body: { phone, role },
          token: accessToken,
        });
        return { success: true, message: "Project shared successfully" };
      } catch (err) {
        return { success: false, message: err instanceof Error ? err.message : "Share failed" };
      }
    },
    [accessToken],
  );

  const acceptShareInvite = useCallback(
    async (memberId: string) => {
      if (!accessToken) return;
      await apiRequest(`/share/${memberId}/accept`, {
        method: "POST",
        token: accessToken,
      });
      await refreshPendingShares();
      await syncNow();
    },
    [accessToken, refreshPendingShares, syncNow],
  );

  return (
    <SyncContext.Provider
      value={{
        syncing,
        lastSyncedAt,
        syncError,
        syncNow,
        shareProject,
        pendingShares,
        acceptShare: acceptShareInvite,
        refreshPendingShares,
      }}
    >
      {children}
    </SyncContext.Provider>
  );
}

export function useSync() {
  const ctx = useContext(SyncContext);
  if (!ctx) throw new Error("useSync must be used within SyncProvider");
  return ctx;
}
