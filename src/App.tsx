import { useEffect, useState } from 'react';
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
import { createDefaultState, loadProgressState, saveProgressState } from './engine/storage';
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
  const [tab, setTab] = useState<MainTab>('home');
  const [openTopicId, setOpenTopicId] = useState<string | null>(null);
  const [showHowItTeaches, setShowHowItTeaches] = useState(false);
  const [activeSession, setActiveSession] = useState<{
    title: string;
    queue: MCQ[];
  } | null>(null);

  useEffect(() => {
    saveProgressState(state);
  }, [state]);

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

  const handleToggleSection = (topicId: string, sectionId: string) => {
    setState((prev) => markLessonSectionCompleted(prev, topicId, sectionId));
  };

  const handleMarkCaseDone = (topicId: string, caseId: string) => {
    setState((prev) => markCaseCompleted(prev, topicId, caseId));
  };

  const handleSaveExam = (attempt: ExamAttempt) => {
    setState((prev) => ({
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

      {activeSession ? (
        <QuestionSession
          title={activeSession.title}
          initialQueue={activeSession.queue}
          questionPool={allReadyQuestions}
          onRecordAnswer={(q, ok, conf, sec) =>
            setState((prev) => recordQuestionAttempt(prev, q, ok, conf, sec))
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
            setOpenTopicId(id);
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
          onOpenTopic={(id) => setOpenTopicId(id)}
        />
      ) : tab === 'exam' ? (
        <ExamSimulatorView readyTopics={READY_TOPICS} onSaveAttempt={handleSaveExam} />
      ) : (
        <ProgressView
          state={state}
          entries={SYLLABUS_ENTRIES}
          readyTopics={READY_TOPICS}
          onImportState={(next) => setState(next)}
          onResetState={() => setState(createDefaultState())}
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
