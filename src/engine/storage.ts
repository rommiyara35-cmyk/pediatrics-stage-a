import { AppProgressState } from '../types/content';

const STORAGE_KEY = 'peds_stage_a_state_v1';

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

export function loadProgressState(): AppProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppProgressState>;
    if (parsed.version !== 1) return createDefaultState();
    const today = getTodayISO();
    const base = createDefaultState();
    const mission =
      parsed.dailyMission && parsed.dailyMission.date === today
        ? parsed.dailyMission
        : base.dailyMission;
    return {
      version: 1,
      questionProgress: parsed.questionProgress ?? {},
      topicProgress: parsed.topicProgress ?? {},
      dailyMission: mission,
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      lastActiveTopicId: parsed.lastActiveTopicId ?? 'guideline-2',
    };
  } catch {
    return createDefaultState();
  }
}

export function saveProgressState(state: AppProgressState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function validateImportedState(rawText: string): AppProgressState | null {
  try {
    const parsed = JSON.parse(rawText) as Partial<AppProgressState>;
    if (!parsed || parsed.version !== 1 || typeof parsed.questionProgress !== 'object') {
      return null;
    }
    const base = createDefaultState();
    return {
      version: 1,
      questionProgress: parsed.questionProgress ?? {},
      topicProgress: parsed.topicProgress ?? {},
      dailyMission: parsed.dailyMission ?? base.dailyMission,
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      lastActiveTopicId: parsed.lastActiveTopicId ?? 'guideline-2',
    };
  } catch {
    return null;
  }
}
