import { useCallback, useEffect, useRef, useState } from 'react';
import { BarChart3, BookOpen, Home, Timer } from 'lucide-react';
import { SYLLABUS_ENTRIES } from './data/syllabus';
import { READY_TOPICS, TOPIC_MAP } from './data/topics';
import {
  getDueQuestions,
  markCaseCompleted,
  markLessonSectionCompleted,
  recordQuestionAttempt,
  selectPracticeQuestions,
} from './engine/srs';
import {
  clearProgressBackupIDB,
  createDefaultState,
  hasStoredProgressSync,
  loadProgressBackupIDB,
  loadProgressState,
  normalizeProgressState,
  persistProgressDual,
  STORAGE_KEY,
} from './engine/storage';
import { AppProgressState, ExamAttempt, MCQ } from './types/content';
import { HomeView } from './components/HomeView';
import { SyllabusView } from './components/SyllabusView';
import { TopicView } from './components/TopicView';
import { QuestionSession } from './components/QuestionSession';
import { ExamSimulatorView } from './components/ExamSimulatorView';
import { ProgressView } from './components/ProgressView';
import { HowItTeachesView } from './components/HowItTeachesView';

type MainTab = 'home' | 'syllabus' | 'exam' | 'progress';

export function App() {
  const [state, setState] = useState<AppProgressState>(() => loadProgressState());
  const [storageWarning, setStorageWarning] = useState(false);
  const latestStateRef = useRef<AppProgressState>(state);
  const userMutatedRef = useRef(false);
  const [tab, setTab] = useState<MainTab>('home');
  const [openTopicId, setOpenTopicId] = useState<string | null>(null);
  const [showHowItTeaches, setShowHowItTeaches] = useState(false);
  const [activeSession, setActiveSession] = useState<{
    title: string;
    queue: MCQ[];
  } | null>(null);

  const updatePersistedState = useCallback(
    (updater: AppProgressState | ((prev: AppProgressState) => AppProgressState)) => {
      userMutatedRef.current = true;
      setState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        latestStateRef.current = next;
        const syncOk = persistProgressDual(next);
        setStorageWarning(!syncOk);
        return next;
      });
    },
    []
  );

  // Hydrate from IndexedDB backup if localStorage was empty/cleared
  useEffect(() => {
    if (hasStoredProgressSync()) return;
    let cancelled = false;
    void loadProgressBackupIDB().then((backup) => {
      if (cancelled || !backup || userMutatedRef.current) return;
      latestStateRef.current = backup;
      setState(backup);
      persistProgressDual(backup);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Flush latest state on pagehide/visibilitychange & sync across browser tabs
  useEffect(() => {
    latestStateRef.current = state;
    const syncOk = persistProgressDual(state);
    setStorageWarning(!syncOk);
  }, [state]);

  useEffect(() => {
    const flushNow = () => {
      persistProgressDual(latestStateRef.current);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') flushNow();
    };
    const onStorageChange = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        const parsed = normalizeProgressState(JSON.parse(e.newValue), true);
        if (parsed) {
          latestStateRef.current = parsed;
          setState(parsed);
        }
      } catch {
        // Ignore malformed cross-tab payload
      }
    };
    window.addEventListener('pagehide', flushNow);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('storage', onStorageChange);
    return () => {
      window.removeEventListener('pagehide', flushNow);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('storage', onStorageChange);
    };
  }, []);

  const allReadyQuestions = READY_TOPICS.flatMap((t) => t.questions);

  const startReviewDue = () => {
    const due = getDueQuestions(state, allReadyQuestions);
    setActiveSession({
      title: 'חזרה מתוזמנת להיום',
      queue: due,
    });
  };

  const startPractice = (
    mode: 'blocked' | 'interleaved',
    onlyTaught: boolean,
    topicId?: string
  ) => {
    const targetTopicId = topicId ?? state.lastActiveTopicId;
    const picked = selectPracticeQuestions(state, READY_TOPICS, {
      mode,
      topicId: mode === 'blocked' ? targetTopicId : undefined,
      onlyTaughtSections: onlyTaught,
      limit: 10,
    });

    if (picked.length === 0 && onlyTaught) {
      // If no lesson section has been marked taught yet, open the topic lesson first
      setOpenTopicId(targetTopicId);
      setTab('syllabus');
      return;
    }

    setActiveSession({
      title:
        mode === 'interleaved'
          ? 'תרגול מעורב (Interleaving)'
          : onlyTaught
            ? 'תרגול פרקים שנלמדו'
            : 'תרגול נושא מלא',
      queue: picked,
    });
  };

  const openTopic = (topicId: string) => {
    setOpenTopicId(topicId);
    updatePersistedState((prev) =>
      prev.lastActiveTopicId === topicId ? prev : { ...prev, lastActiveTopicId: topicId }
    );
  };

  const handleToggleSection = (topicId: string, sectionId: string) => {
    updatePersistedState((prev) => markLessonSectionCompleted(prev, topicId, sectionId));
  };

  const handleMarkCaseDone = (topicId: string, caseId: string) => {
    updatePersistedState((prev) => markCaseCompleted(prev, topicId, caseId));
  };

  const handleSaveExam = (attempt: ExamAttempt) => {
    updatePersistedState((prev) => ({
      ...prev,
      examHistory: [attempt, ...prev.examHistory].slice(0, 30),
    }));
  };

  return (
    <div className="app-shell">
      <header className="top-header">
        <div>
          <h1 className="top-title">שלב א׳ ברפואת ילדים</h1>
          <p className="top-subtitle">מבוסס סילבוס אישי בלבד • מקומי וללא שרת</p>
        </div>
        <span className="pill pill-blue">
          {READY_TOPICS.length}/{SYLLABUS_ENTRIES.length} מוכנים
        </span>
      </header>

      {storageWarning && (
        <div className="alert-banner alert-orange" style={{ marginBottom: 12 }}>
          אזהרת שמירה: אחסון הדפדפן חסום או מלא — ההתקדמות נשמרת בגיבוי IndexedDB בלבד. מומלץ לייצא גיבוי JSON במסך ההתקדמות.
        </div>
      )}

      {activeSession ? (
        <QuestionSession
          title={activeSession.title}
          initialQueue={activeSession.queue}
          questionPool={allReadyQuestions}
          onRecordAnswer={(q, ok, conf, sec) =>
            updatePersistedState((prev) => recordQuestionAttempt(prev, q, ok, conf, sec))
          }
          onExit={() => setActiveSession(null)}
        />
      ) : showHowItTeaches ? (
        <HowItTeachesView onBack={() => setShowHowItTeaches(false)} />
      ) : openTopicId && TOPIC_MAP[openTopicId] ? (
        <TopicView
          topic={TOPIC_MAP[openTopicId]}
          state={state}
          onBack={() => setOpenTopicId(null)}
          onToggleSectionDone={handleToggleSection}
          onMarkCaseDone={handleMarkCaseDone}
          onStartTopicPractice={(tId, onlyTaught) => startPractice('blocked', onlyTaught, tId)}
        />
      ) : tab === 'home' ? (
        <HomeView
          state={state}
          readyTopics={READY_TOPICS}
          allQuestions={allReadyQuestions}
          onOpenTopic={(id) => {
            openTopic(id);
            setTab('syllabus');
          }}
          onStartReviewDue={startReviewDue}
          onStartPractice={(mode, onlyTaught) => startPractice(mode, onlyTaught)}
          onOpenHowItTeaches={() => setShowHowItTeaches(true)}
        />
      ) : tab === 'syllabus' ? (
        <SyllabusView
          entries={SYLLABUS_ENTRIES}
          topicMap={TOPIC_MAP}
          onOpenTopic={(id) => openTopic(id)}
        />
      ) : tab === 'exam' ? (
        <ExamSimulatorView readyTopics={READY_TOPICS} onSaveAttempt={handleSaveExam} />
      ) : (
        <ProgressView
          state={state}
          entries={SYLLABUS_ENTRIES}
          readyTopics={READY_TOPICS}
          onImportState={(next) => updatePersistedState(next)}
          onResetState={() => {
            const fresh = createDefaultState();
            updatePersistedState(fresh);
            void clearProgressBackupIDB();
          }}
        />
      )}

      {!activeSession && (
        <nav className="bottom-nav" aria-label="ניווט ראשי">
          <div className="bottom-nav-inner">
            <button
              type="button"
              className={`nav-item ${tab === 'home' && !openTopicId ? 'active' : ''}`}
              onClick={() => {
                setOpenTopicId(null);
                setShowHowItTeaches(false);
                setTab('home');
              }}
            >
              <Home size={20} />
              <span>בית</span>
            </button>
            <button
              type="button"
              className={`nav-item ${tab === 'syllabus' || openTopicId ? 'active' : ''}`}
              onClick={() => {
                setOpenTopicId(null);
                setShowHowItTeaches(false);
                setTab('syllabus');
              }}
            >
              <BookOpen size={20} />
              <span>סילבוס</span>
            </button>
            <button
              type="button"
              className={`nav-item ${tab === 'exam' && !openTopicId ? 'active' : ''}`}
              onClick={() => {
                setOpenTopicId(null);
                setShowHowItTeaches(false);
                setTab('exam');
              }}
            >
              <Timer size={20} />
              <span>בחינה</span>
            </button>
            <button
              type="button"
              className={`nav-item ${tab === 'progress' && !openTopicId ? 'active' : ''}`}
              onClick={() => {
                setOpenTopicId(null);
                setShowHowItTeaches(false);
                setTab('progress');
              }}
            >
              <BarChart3 size={20} />
              <span>התקדמות</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}

export default App;
