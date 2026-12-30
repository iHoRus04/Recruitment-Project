import { useCallback, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "jobit_recent_jobs";
const SYNC_EVENT = "jobit:recent-jobs-change";
const MAX_RECENT_JOBS = 8;

function readRecentEntries() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry) => entry && entry.id != null)
      .slice(0, MAX_RECENT_JOBS)
      .map((entry) => ({
        id: String(entry.id),
        viewedAt: entry.viewedAt || null,
      }));
  } catch {
    return [];
  }
}

function writeRecentEntries(entries) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: entries }));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

export function useRecentJobs() {
  const [recentEntries, setRecentEntries] = useState(readRecentEntries);

  useEffect(() => {
    const handleCustomSync = (event) => {
      setRecentEntries(
        Array.isArray(event.detail) ? event.detail : readRecentEntries(),
      );
    };

    const handleStorageSync = (event) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        setRecentEntries(readRecentEntries());
      }
    };

    window.addEventListener(SYNC_EVENT, handleCustomSync);
    window.addEventListener("storage", handleStorageSync);
    return () => {
      window.removeEventListener(SYNC_EVENT, handleCustomSync);
      window.removeEventListener("storage", handleStorageSync);
    };
  }, []);

  const recentIds = useMemo(
    () => recentEntries.map((entry) => entry.id),
    [recentEntries],
  );

  const recordRecentJob = useCallback((jobId) => {
    if (jobId == null) return;
    const normalizedId = String(jobId);
    const current = readRecentEntries().filter(
      (entry) => entry.id !== normalizedId,
    );
    const next = [
      { id: normalizedId, viewedAt: new Date().toISOString() },
      ...current,
    ].slice(0, MAX_RECENT_JOBS);

    writeRecentEntries(next);
    setRecentEntries(next);
  }, []);

  const clearRecent = useCallback(() => {
    writeRecentEntries([]);
    setRecentEntries([]);
  }, []);

  return {
    recentEntries,
    recentIds,
    recentCount: recentEntries.length,
    recordRecentJob,
    clearRecent,
  };
}
