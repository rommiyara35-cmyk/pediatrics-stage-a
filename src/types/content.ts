export type ConfidenceLevel = 'low' | 'medium' | 'high';
export type QuestionDifficulty = 'easy' | 'medium' | 'hard';
export type QuestionType = 'case' | 'recall' | 'management';
export type QuestionOrigin = 'AI-written from the syllabus' | 'official';

export interface SourceCitation {
  file: string;
  page: string;
  section: string;
  quote?: string;
}

export interface SourceConflict {
  topic: string;
  sourceA: string;
  claimA: string;
  sourceB: string;
  claimB: string;
}

export interface LessonSection {
  id: string;
  title: string;
  summaryPoints: string[];
  keyNumbers?: string[];
  clinicalPearl?: string;
  source: SourceCitation;
}

export interface DifferentialOption {
  id: string;
  diagnosis: string;
  idealRank: number;
  fitsReason: string;
  againstReason: string;
  source: SourceCitation;
}

export interface TreatmentStep {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  optionExplanations: string[];
  source: SourceCitation;
}

export interface ClinicalCase {
  id: string;
  topicId: string;
  title: string;
  vignette: {
    age: string;
    presentation: string;
    history: string;
    exam: string;
    labsImaging: string;
  };
  differentialPrompt: string;
  differentials: DifferentialOption[];
  treatmentSteps: TreatmentStep[];
  followUpSummary: string;
  complicationsSummary: string;
  source: SourceCitation;
}

export interface MCQ {
  id: string;
  topicId: string;
  lessonSectionId: string;
  difficulty: QuestionDifficulty;
  type: QuestionType;
  origin: QuestionOrigin;
  stem: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  distractorExplanations: [string, string, string, string];
  reteachSummary: string;
  similarQuestionId: string;
  source: SourceCitation;
}

export interface TopicContent {
  id: string;
  number: string;
  titleHe: string;
  titleEn: string;
  category: 'guideline' | 'nelson';
  status: 'ready' | 'pending';
  sourceFiles: string[];
  lessonSections: LessonSection[];
  conflicts: SourceConflict[];
  cases: ClinicalCase[];
  questions: MCQ[];
  missingFromSources: string[];
}

export interface SyllabusEntry {
  id: string;
  order: number;
  number: string;
  titleHe: string;
  titleEn: string;
  category: 'guideline' | 'nelson';
  status: 'ready' | 'pending';
  pagesInfo: string;
  chaptersCount?: number;
  summaryTablesCount?: number;
  sourceFile: string;
}

export interface QuestionProgress {
  questionId: string;
  topicId: string;
  attempts: number;
  correctCount: number;
  lastCorrect: boolean;
  lastConfidence: ConfidenceLevel;
  confidentWrongCount: number;
  priorityReview: boolean;
  intervalDays: number;
  srsStepIndex: number;
  nextReviewAt: string; // ISO date YYYY-MM-DD
  lastAnsweredAt: string;
}

export interface TopicProgress {
  topicId: string;
  completedSectionIds: string[];
  completedCaseIds: string[];
  intervalDays: number;
  srsStepIndex: number;
  nextReviewAt: string;
  lastStudiedAt: string;
}

export interface DailyMissionState {
  date: string; // YYYY-MM-DD
  itemsCompleted: number;
  minutesAccumulated: number;
  targetItems: number;
}

export interface ExamAttempt {
  id: string;
  createdAt: string;
  topicIds: string[];
  totalQuestions: number;
  correctCount: number;
  durationSeconds: number;
  perTopic: Record<string, { total: number; correct: number }>;
}

export interface AppProgressState {
  version: 1;
  questionProgress: Record<string, QuestionProgress>;
  topicProgress: Record<string, TopicProgress>;
  dailyMission: DailyMissionState;
  examHistory: ExamAttempt[];
  lastActiveTopicId: string;
}
