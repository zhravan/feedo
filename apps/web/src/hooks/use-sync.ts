import { performSync, startBackgroundSync } from "@/lib/sync";
import { useCallback, useEffect, useState } from "react";

export function useSync() {
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncAt, setLastSyncAt] = useState<Date | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const sync = useCallback(async () => {
    setIsSyncing(true);
    setError(null);

    try {
      await performSync();
      setLastSyncAt(new Date());
    } catch (err) {
      setError(err as Error);
      console.error("Sync error:", err);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    startBackgroundSync();

    const interval = setInterval(
      () => {
        sync();
      },
      5 * 60 * 1000
    );

    return () => clearInterval(interval);
  }, [sync]);

  return {
    sync,
    isSyncing,
    lastSyncAt,
    error,
  };
}
