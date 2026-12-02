"use client";

import React, { useState, useEffect } from "react";
import { Wifi, WifiOff, RefreshCw, CheckCircle2, ShieldCheck } from "lucide-react";
import { getOfflineSyncMetadata, saveHelplinesToIndexedDB } from "@/lib/offline-storage";

export default function OfflineSyncBanner() {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [lastSyncTime, setLastSyncTime] = useState<number | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncCount, setSyncCount] = useState<number>(0);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsOnline(navigator.onLine);

      const handleOnline = () => setIsOnline(true);
      const handleOffline = () => setIsOnline(false);

      window.addEventListener("online", handleOnline);
      window.addEventListener("offline", handleOffline);

      // Check IndexedDB sync metadata
      getOfflineSyncMetadata().then((meta) => {
        setLastSyncTime(meta.lastSync);
        setSyncCount(meta.count);
      });

      return () => {
        window.removeEventListener("online", handleOnline);
        window.removeEventListener("offline", handleOffline);
      };
    }
  }, []);

  const handleManualSync = async () => {
    if (!isOnline) return;
    setIsSyncing(true);
    try {
      const res = await fetch("/api/helplines");
      const json = await res.json();
      if (json.success && json.data) {
        await saveHelplinesToIndexedDB(json.data);
        const meta = await getOfflineSyncMetadata();
        setLastSyncTime(meta.lastSync);
        setSyncCount(meta.count);
      }
    } catch (err) {
      console.warn("Manual sync error:", err);
    } finally {
      setIsSyncing(false);
    }
  };

  if (isOnline && !lastSyncTime) {
    return null; // Keep navbar quiet if regular online
  }

  return (
    <div
      className={`w-full py-1.5 px-4 text-xs font-medium transition-all ${
        !isOnline
          ? "bg-amber-600 text-white"
          : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700"
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {!isOnline ? (
            <>
              <WifiOff className="w-3.5 h-3.5 shrink-0 animate-pulse" />
              <span>
                <strong>Offline Mode Active:</strong> All emergency helplines and self-help tools are cached in IndexedDB and fully available without internet.
              </span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>
                Offline Ready • {syncCount > 0 ? `${syncCount} helplines cached` : "Cached in browser"}
                {lastSyncTime && (
                  <span className="text-slate-400 ml-1">
                    (Last synced: {new Date(lastSyncTime).toLocaleDateString()})
                  </span>
                )}
              </span>
            </>
          )}
        </div>

        {isOnline && (
          <button
            onClick={handleManualSync}
            disabled={isSyncing}
            className="flex items-center gap-1 text-[11px] font-semibold text-brand-700 dark:text-brand-400 hover:underline disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${isSyncing ? "animate-spin" : ""}`} />
            <span>{isSyncing ? "Syncing..." : "Update Cache"}</span>
          </button>
        )}
      </div>
    </div>
  );
}
