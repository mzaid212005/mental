"use client";

import { Helpline, MoodEntry } from "@/types";
import { FALLBACK_HELPLINES } from "./initial-helplines";

const DB_NAME = "vtu_mental_health_cache";
const DB_VERSION = 1;
const STORE_HELPLINES = "helplines";
const STORE_JOURNAL = "journal_entries";
const STORE_META = "metadata";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      return reject(new Error("IndexedDB is not available"));
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_HELPLINES)) {
        db.createObjectStore(STORE_HELPLINES, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_JOURNAL)) {
        db.createObjectStore(STORE_JOURNAL, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: "key" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveHelplinesToIndexedDB(helplines: Helpline[]): Promise<void> {
  try {
    const db = await openDatabase();
    const tx = db.transaction([STORE_HELPLINES, STORE_META], "readwrite");
    const store = tx.objectStore(STORE_HELPLINES);
    const metaStore = tx.objectStore(STORE_META);

    // Clear and re-populate
    store.clear();
    for (const helpline of helplines) {
      store.put(helpline);
    }

    metaStore.put({
      key: "lastHelplineSync",
      timestamp: Date.now(),
      count: helplines.length,
    });

    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn("Failed to cache helplines in IndexedDB, fallback to localStorage", err);
    try {
      localStorage.setItem("vtu_cached_helplines", JSON.stringify(helplines));
      localStorage.setItem("vtu_cached_helplines_time", Date.now().toString());
    } catch {
      // ignore
    }
  }
}

export async function getHelplinesFromIndexedDB(): Promise<Helpline[]> {
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORE_HELPLINES, "readonly");
    const store = tx.objectStore(STORE_HELPLINES);
    const request = store.getAll();

    return new Promise((resolve) => {
      request.onsuccess = () => {
        const results = request.result as Helpline[];
        if (results && results.length > 0) {
          resolve(results);
        } else {
          resolve(FALLBACK_HELPLINES);
        }
      };
      request.onerror = () => resolve(FALLBACK_HELPLINES);
    });
  } catch (err) {
    console.warn("Could not read from IndexedDB, checking localStorage fallback", err);
    try {
      const local = localStorage.getItem("vtu_cached_helplines");
      if (local) {
        return JSON.parse(local);
      }
    } catch {
      // ignore
    }
    return FALLBACK_HELPLINES;
  }
}

export async function getOfflineSyncMetadata(): Promise<{ lastSync: number | null; count: number }> {
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORE_META, "readonly");
    const store = tx.objectStore(STORE_META);
    const request = store.get("lastHelplineSync");

    return new Promise((resolve) => {
      request.onsuccess = () => {
        const result = request.result;
        if (result) {
          resolve({ lastSync: result.timestamp, count: result.count });
        } else {
          resolve({ lastSync: null, count: 0 });
        }
      };
      request.onerror = () => resolve({ lastSync: null, count: 0 });
    });
  } catch {
    const fallbackTime = typeof window !== "undefined" ? localStorage.getItem("vtu_cached_helplines_time") : null;
    return {
      lastSync: fallbackTime ? parseInt(fallbackTime, 10) : null,
      count: 0,
    };
  }
}

// Encrypted or private mood journal entries storage in IndexedDB
export async function saveJournalEntry(entry: MoodEntry): Promise<void> {
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORE_JOURNAL, "readwrite");
    const store = tx.objectStore(STORE_JOURNAL);
    store.put(entry);

    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn("IndexedDB journal save failed, fallback to localStorage", err);
    const existing = getLocalJournalFallback();
    existing.unshift(entry);
    localStorage.setItem("vtu_journal_entries", JSON.stringify(existing));
  }
}

export async function getJournalEntries(): Promise<MoodEntry[]> {
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORE_JOURNAL, "readonly");
    const store = tx.objectStore(STORE_JOURNAL);
    const request = store.getAll();

    return new Promise((resolve) => {
      request.onsuccess = () => {
        const results = (request.result as MoodEntry[]) || [];
        // sort descending by timestamp
        results.sort((a, b) => b.timestamp - a.timestamp);
        resolve(results);
      };
      request.onerror = () => resolve(getLocalJournalFallback());
    });
  } catch {
    return getLocalJournalFallback();
  }
}

export async function deleteJournalEntry(id: string): Promise<void> {
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORE_JOURNAL, "readwrite");
    const store = tx.objectStore(STORE_JOURNAL);
    store.delete(id);

    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const existing = getLocalJournalFallback().filter((e) => e.id !== id);
    localStorage.setItem("vtu_journal_entries", JSON.stringify(existing));
  }
}

function getLocalJournalFallback(): MoodEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem("vtu_journal_entries");
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}
