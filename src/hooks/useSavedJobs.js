import { useCallback, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "jobit_saved_jobs";
const SYNC_EVENT = "jobit:saved-jobs-change";

function readSavedEntries() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry) => entry && entry.id != null)
      .map((entry) => ({
        id: String(entry.id),
        savedAt: entry.savedAt || null,
      }));
  } catch {
    return [];
  }
}

function writeSavedEntries(entries) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: entries }));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

export function useSavedJobs() {
  const [savedEntries, setSavedEntries] = useState(readSavedEntries);

  useEffect(() => {
    const handleCustomSync = (event) => {
      setSavedEntries(
        Array.isArray(event.detail) ? event.detail : readSavedEntries(),
      );
    };

    const handleStorageSync = (event) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        setSavedEntries(readSavedEntries());
      }
    };

    window.addEventListener(SYNC_EVENT, handleCustomSync);
    window.addEventListener("storage", handleStorageSync);
    return () => {
      window.removeEventListener(SYNC_EVENT, handleCustomSync);
      window.removeEventListener("storage", handleStorageSync);
    };
  }, []);

  const savedIdSet = useMemo(
    () => new Set(savedEntries.map((entry) => entry.id)),
    [savedEntries],
  );

  const savedIds = useMemo(
    () => savedEntries.map((entry) => entry.id),
    [savedEntries],
  );

  const isSaved = useCallback(
    (jobId) => {
      if (jobId == null) return false;
      return savedIdSet.has(String(jobId));
    },
    [savedIdSet],
  );

  const toggleSave = useCallback((jobId) => {
    if (jobId == null) return false;
    const normalizedId = String(jobId);
    const current = readSavedEntries();
    const exists = current.some((entry) => entry.id === normalizedId);

    const next = exists
      ? current.filter((entry) => entry.id !== normalizedId)
      : [
          { id: normalizedId, savedAt: new Date().toISOString() },
          ...current,
        ];

    writeSavedEntries(next);
    setSavedEntries(next);
    return !exists;
  }, []);

  const removeSaved = useCallback((jobId) => {
    if (jobId == null) return;
    const normalizedId = String(jobId);
    const next = readSavedEntries().filter((entry) => entry.id !== normalizedId);
    writeSavedEntries(next);
    setSavedEntries(next);
  }, []);

  const clearSaved = useCallback(() => {
    writeSavedEntries([]);
    setSavedEntries([]);
  }, []);

  return {
    savedEntries,
    savedIds,
    savedCount: savedEntries.length,
    isSaved,
    toggleSave,
    removeSaved,
    clearSaved,
  };
}
