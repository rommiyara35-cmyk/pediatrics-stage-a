import {
  AppProgressState,
  ConfidenceLevel,
  MCQ,
  QuestionDifficulty,
  QuestionProgress,
  TopicContent,
  TopicProgress,
} from '../types/content';
import { getTodayISO } from './storage';

export const SRS_INTERVALS = [1, 3, 7, 14, 30] as const;

export function addDaysISO(baseDateISO: string, days: number): string {
  const [y, m, d] = baseDateISO.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function recordQuestionAttempt(
  state: AppProgressState,
  question: MCQ,
  isCorrect: boolean,
  confidence: ConfidenceLevel,
  elapsedSeconds = 45
): AppProgressState {
  const today = getTodayISO();
  const prev = state.questionProgress[question.id];
  const prevStep = prev ? prev.srsStepIndex : -1;

  let nextStepIndex: number;
  let nextInterval: number;
  let priorityReview = false;
  let confidentWrongCount = prev?.confidentWrongCount ?? 0;

  if (isCorrect) {
    nextStepIndex = Math.min(prevStep + 1, SRS_INTERVALS.length - 1);
    nextInterval = SRS_INTERVALS[nextStepIndex];
    priorityReview = false;
  } else {
    nextStepIndex = 0;
    nextInterval = SRS_INTERVALS[0]; // 1 day
    if (confidence === 'high') {
      confidentWrongCount += 1;
      priorityReview = true;
    }
  }

  const nextReviewAt = priorityReview
    ? today // Confident-and-wrong stays immediately due with highest review priority
    : addDaysISO(today, nextInterval);

  const updatedQP: QuestionProgress = {
    questionId: question.id,
    topicId: question.topicId,
    attempts: (prev?.attempts ?? 0) + 1,
    correctCount: (prev?.correctCount ?? 0) + (isCorrect ? 1 : 0),
    lastCorrect: isCorrect,
    lastConfidence: confidence,
    confidentWrongCount,
    priorityReview,
    intervalDays: nextInterval,
    srsStepIndex: nextStepIndex,
    nextReviewAt,
    lastAnsweredAt: new Date().toISOString(),
  };

  const prevMission =
    state.dailyMission.date === today
      ? state.dailyMission
      : { date: today, itemsCompleted: 0, minutesAccumulated: 0, targetItems: 10 };

  const topicPrev = state.topicProgress[question.topicId];
  const topicNextStep = isCorrect
    ? Math.min((topicPrev?.srsStepIndex ?? 0) + (!prev ? 1 : 0), SRS_INTERVALS.length - 1)
    : 0;
  const topicNextInterval = SRS_INTERVALS[topicNextStep];

  const updatedTopic: TopicProgress = {
    topicId: question.topicId,
    completedSectionIds: topicPrev?.completedSectionIds ?? [],
    completedCaseIds: topicPrev?.completedCaseIds ?? [],
    intervalDays: topicNextInterval,
    srsStepIndex: topicNextStep,
    nextReviewAt: topicPrev?.nextReviewAt ?? addDaysISO(today, 1),
    lastStudiedAt: new Date().toISOString(),
  };

  return {
    ...state,
    questionProgress: {
      ...state.questionProgress,
      [question.id]: updatedQP,
    },
    topicProgress: {
      ...state.topicProgress,
      [question.topicId]: updatedTopic,
    },
    dailyMission: {
      ...prevMission,
      itemsCompleted: prevMission.itemsCompleted + 1,
      minutesAccumulated: +(prevMission.minutesAccumulated + elapsedSeconds / 60).toFixed(1),
    },
    lastActiveTopicId: question.topicId,
  };
}

export function markLessonSectionCompleted(
  state: AppProgressState,
  topicId: string,
  sectionId: string
): AppProgressState {
  const today = getTodayISO();
  const prev = state.topicProgress[topicId];
  const existing = prev?.completedSectionIds ?? [];
  const nextSections = existing.includes(sectionId)
    ? existing.filter((id) => id !== sectionId)
    : [...existing, sectionId];
  const nextStep = prev?.srsStepIndex ?? 0;
  const interval = SRS_INTERVALS[nextStep];

  return {
    ...state,
    topicProgress: {
      ...state.topicProgress,
      [topicId]: {
        topicId,
        completedSectionIds: nextSections,
        completedCaseIds: prev?.completedCaseIds ?? [],
        intervalDays: interval,
        srsStepIndex: nextStep,
        nextReviewAt: prev?.nextReviewAt ?? addDaysISO(today, interval),
        lastStudiedAt: new Date().toISOString(),
      },
    },
    lastActiveTopicId: topicId,
  };
}

export function markCaseCompleted(
  state: AppProgressState,
  topicId: string,
  caseId: string
): AppProgressState {
  const today = getTodayISO();
  const prev = state.topicProgress[topicId];
  const existing = prev?.completedCaseIds ?? [];
  const nextCases = existing.includes(caseId) ? existing : [...existing, caseId];

  return {
    ...state,
    topicProgress: {
      ...state.topicProgress,
      [topicId]: {
        topicId,
        completedSectionIds: prev?.completedSectionIds ?? [],
        completedCaseIds: nextCases,
        intervalDays: prev?.intervalDays ?? SRS_INTERVALS[0],
        srsStepIndex: prev?.srsStepIndex ?? 0,
        nextReviewAt: prev?.nextReviewAt ?? addDaysISO(today, 1),
        lastStudiedAt: new Date().toISOString(),
      },
    },
    lastActiveTopicId: topicId,
  };
}

export function getDueQuestions(
  state: AppProgressState,
  allQuestions: MCQ[],
  topicId?: string
): MCQ[] {
  const today = getTodayISO();
  const pool = topicId ? allQuestions.filter((q) => q.topicId === topicId) : allQuestions;
  const due = pool.filter((q) => {
    const qp = state.questionProgress[q.id];
    if (!qp) return false;
    return qp.priorityReview || qp.nextReviewAt <= today;
  });

  // Sort confident-and-wrong priority items first, then most overdue
  return due.sort((a, b) => {
    const qa = state.questionProgress[a.id];
    const qb = state.questionProgress[b.id];
    if (qa.priorityReview !== qb.priorityReview) return qa.priorityReview ? -1 : 1;
    if (qa.confidentWrongCount !== qb.confidentWrongCount) {
      return qb.confidentWrongCount - qa.confidentWrongCount;
    }
    return qa.nextReviewAt.localeCompare(qb.nextReviewAt);
  });
}

export function getTopicTargetDifficulty(
  state: AppProgressState,
  topicId: string
): QuestionDifficulty {
  const records = Object.values(state.questionProgress).filter((q) => q.topicId === topicId);
  if (records.length < 3) return 'easy';
  const totalAttempts = records.reduce((s, r) => s + r.attempts, 0);
  const totalCorrect = records.reduce((s, r) => s + r.correctCount, 0);
  const acc = totalAttempts > 0 ? totalCorrect / totalAttempts : 0;
  if (acc >= 0.78) return 'hard';
  if (acc >= 0.55) return 'medium';
  return 'easy';
}

/**
 * Selects questions using adaptive difficulty (gradually rising as user improves),
 * prioritizing taught sections if requested, and supporting interleaved mixing.
 */
export function selectPracticeQuestions(
  state: AppProgressState,
  topics: TopicContent[],
  options: {
    mode: 'blocked' | 'interleaved';
    topicId?: string;
    onlyTaughtSections?: boolean;
    limit?: number;
  }
): MCQ[] {
  const limit = options.limit ?? 10;
  const readyTopics = topics.filter((t) => t.status === 'ready');
  const selectedTopics =
    options.mode === 'blocked' && options.topicId
      ? readyTopics.filter((t) => t.id === options.topicId)
      : readyTopics;

  let pool: MCQ[] = [];
  for (const t of selectedTopics) {
    const taught = state.topicProgress[t.id]?.completedSectionIds ?? [];
    const qs = options.onlyTaughtSections
      ? taught.length > 0
        ? t.questions.filter((q) => taught.includes(q.lessonSectionId))
        : []
      : t.questions;
    pool.push(...qs);
  }

  if (pool.length === 0) return [];

  const diffOrder: Record<QuestionDifficulty, number> = { easy: 0, medium: 1, hard: 2 };

  // Score each question: unseen/overdue first, match adaptive difficulty
  const scored = pool.map((q) => {
    const qp = state.questionProgress[q.id];
    const target = getTopicTargetDifficulty(state, q.topicId);
    const diffDist = Math.abs(diffOrder[q.difficulty] - diffOrder[target]);
    const priorityBoost = qp?.priorityReview ? -100 : 0;
    const unseenBoost = !qp ? -20 : 0;
    const wrongBoost = qp && !qp.lastCorrect ? -15 : 0;
    return {
      q,
      score: priorityBoost + unseenBoost + wrongBoost + diffDist * 5 + (qp?.attempts ?? 0) * 2,
    };
  });

  scored.sort((a, b) => a.score - b.score);
  const chosen = scored.slice(0, limit).map((s) => s.q);

  if (options.mode === 'interleaved') {
    // Shuffle for interleaving across types/sections/topics
    for (let i = chosen.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [chosen[i], chosen[j]] = [chosen[j], chosen[i]];
    }
  }
  return chosen;
}

export function getTopicStrength(
  state: AppProgressState,
  topic: TopicContent
): { accuracy: number | null; masteredCount: number; priorityCount: number; attemptsCount: number } {
  const records = topic.questions
    .map((q) => state.questionProgress[q.id])
    .filter((r): r is QuestionProgress => Boolean(r));
  if (records.length === 0) {
    return { accuracy: null, masteredCount: 0, priorityCount: 0, attemptsCount: 0 };
  }
  const attempts = records.reduce((s, r) => s + r.attempts, 0);
  const correct = records.reduce((s, r) => s + r.correctCount, 0);
  const masteredCount = records.filter((r) => r.srsStepIndex >= 2 && r.lastCorrect).length;
  const priorityCount = records.filter((r) => r.priorityReview).length;
  return {
    accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : null,
    masteredCount,
    priorityCount,
    attemptsCount: records.length,
  };
}
