import { AppProgressState } from '../types/content';

export const STORAGE_KEY = 'peds_stage_a_state_v1';
const IDB_NAME = 'peds_stage_a_db';
const IDB_STORE = 'progress';
const IDB_RECORD_KEY = 'state';

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultState(): AppProgressState {
  return {
    version: 1,
    questionProgress: {},
    topicProgress: {},
    dailyMission: {
      date: getTodayISO(),
      itemsCompleted: 0,
      minutesAccumulated: 0,
      targetItems: 10,
    },
    examHistory: [],
    lastActiveTopicId: 'guideline-2',
  };
}

export function normalizeProgressState(
  parsed: Partial<AppProgressState> | null | undefined,
  resetStaleMissionDate = true
): AppProgressState | null {
  if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
    return null;
  }
  const today = getTodayISO();
  const base = createDefaultState();

  const rawMission = parsed.dailyMission;
  const missionValid =
    rawMission &&
    typeof rawMission === 'object' &&
    typeof rawMission.date === 'string' &&
    typeof rawMission.itemsCompleted === 'number' &&
    typeof rawMission.minutesAccumulated === 'number';

  const mission =
    missionValid && (!resetStaleMissionDate || rawMission.date === today)
      ? {
          date: rawMission.date,
          itemsCompleted: Math.max(0, rawMission.itemsCompleted),
          minutesAccumulated: Math.max(0, rawMission.minutesAccumulated),
          targetItems:
            typeof rawMission.targetItems === 'number' && rawMission.targetItems > 0
              ? rawMission.targetItems
              : base.dailyMission.targetItems,
        }
      : base.dailyMission;

  const questionProgress =
    parsed.questionProgress &&
    typeof parsed.questionProgress === 'object' &&
    !Array.isArray(parsed.questionProgress)
      ? parsed.questionProgress
      : {};

  const topicProgress =
    parsed.topicProgress &&
    typeof parsed.topicProgress === 'object' &&
    !Array.isArray(parsed.topicProgress)
      ? parsed.topicProgress
      : {};

  return {
    version: 1,
    questionProgress,
    topicProgress,
    dailyMission: mission,
    examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
    lastActiveTopicId:
      typeof parsed.lastActiveTopicId === 'string' && parsed.lastActiveTopicId.length > 0
        ? parsed.lastActiveTopicId
        : base.lastActiveTopicId,
  };
}

export function hasStoredProgressSync(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function loadProgressState(): AppProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppProgressState>;
    return normalizeProgressState(parsed, true) ?? createDefaultState();
  } catch {
    return createDefaultState();
  }
}

export function saveProgressState(state: AppProgressState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function openProgressDB(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveProgressBackupIDB(state: AppProgressState): Promise<boolean> {
  const db = await openProgressDB();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(state, IDB_RECORD_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    } catch {
      db.close();
      resolve(false);
    }
  });
}

export async function loadProgressBackupIDB(): Promise<AppProgressState | null> {
  const db = await openProgressDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(IDB_RECORD_KEY);
      req.onsuccess = () => {
        db.close();
        resolve(normalizeProgressState(req.result as Partial<AppProgressState>, true));
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function clearProgressBackupIDB(): Promise<void> {
  const db = await openProgressDB();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(IDB_RECORD_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export function persistProgressDual(state: AppProgressState): boolean {
  const syncOk = saveProgressState(state);
  void saveProgressBackupIDB(state);
  return syncOk;
}

export function validateImportedState(rawText: string): AppProgressState | null {
  try {
    const parsed = JSON.parse(rawText) as Partial<AppProgressState>;
    if (!parsed || parsed.version !== 1 || typeof parsed.questionProgress !== 'object') {
      return null;
    }
    return normalizeProgressState(parsed, false);
  } catch {
    return null;
  }
}
