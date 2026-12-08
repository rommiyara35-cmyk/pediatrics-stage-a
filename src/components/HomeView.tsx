import { ArrowLeft, BookOpen, Brain, Clock, Info, Shuffle, Sparkles } from 'lucide-react';
import { AppProgressState, MCQ, TopicContent } from '../types/content';
import { getDueQuestions } from '../engine/srs';
import { BidiText, formatCountHe } from './BidiText';

interface HomeViewProps {
  state: AppProgressState;
  readyTopics: TopicContent[];
  allQuestions: MCQ[];
  onOpenTopic: (topicId: string) => void;
  onStartReviewDue: () => void;
  onStartPractice: (mode: 'blocked' | 'interleaved', onlyTaught: boolean) => void;
  onOpenHowItTeaches: () => void;
}

export function HomeView({
  state,
  readyTopics,
  allQuestions,
  onOpenTopic,
  onStartReviewDue,
  onStartPractice,
  onOpenHowItTeaches,
}: HomeViewProps) {
  const activeTopic =
    readyTopics.find((t) => t.id === state.lastActiveTopicId) ?? readyTopics[0];
  const dueQuestions = getDueQuestions(state, allQuestions);
  const priorityCount = dueQuestions.filter(
    (q) => state.questionProgress[q.id]?.priorityReview
  ).length;

  const completedSections = activeTopic
    ? state.topicProgress[activeTopic.id]?.completedSectionIds.length ?? 0
    : 0;
  const totalSections = activeTopic?.lessonSections.length ?? 0;

  const missionPct = Math.min(
    100,
    Math.round((state.dailyMission.itemsCompleted / state.dailyMission.targetItems) * 100)
  );

  return (
    <div>
      {/* Gentle Daily Mission (10-15 min, zero guilt mechanics) */}
      <div className="card">
        <div className="row-between">
          <div>
            <div className="pill pill-blue">
              <Clock size={13} />
              <span>יעד יומי רגוע (10–15 דקות)</span>
            </div>
            <h2 className="card-title" style={{ marginTop: 8 }}>
              {state.dailyMission.itemsCompleted >= state.dailyMission.targetItems
                ? 'השלמת את היעד היומי שלך להיום'
                : `השלמת ${state.dailyMission.itemsCompleted} מתוך ${state.dailyMission.targetItems} שאלות היום`}
            </h2>
          </div>
          <span className="muted">
            ~{Math.round(state.dailyMission.minutesAccumulated)} דק׳
          </span>
        </div>
        <div className="progress-track" style={{ marginTop: 8 }}>
          <div className="progress-fill" style={{ width: `${missionPct}%` }} />
        </div>
        <p className="muted" style={{ marginBottom: 0, marginTop: 8 }}>
          קצב קבוע ומתמשך עדיף על מרתון. אפשר לעצור בכל רגע ולהמשיך מאותה נקודה.
        </p>
      </div>

      {/* Continue Next Lesson */}
      {activeTopic && (
        <div className="card">
          <div className="row-between">
            <span className="pill pill-green">המשך מהמקום שבו עצרת</span>
            <span className="muted">
              {completedSections}/{totalSections} סעיפי שיעור
            </span>
          </div>
          <h2 className="card-title" style={{ marginTop: 10 }}>
            {activeTopic.number}: <BidiText text={activeTopic.titleHe} />
          </h2>
          <p className="muted" style={{ marginTop: 0 }}>
            כולל שיעור מבוסס-מקור, {formatCountHe(activeTopic.cases.length, 'מקרה קליני', 'מקרים קליניים')} (אבחנה מבדלת + טיפול) ו-{activeTopic.questions.length} שאלות.
          </p>
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => onOpenTopic(activeTopic.id)}
          >
            <BookOpen size={18} />
            <span>
              {completedSections === 0 ? 'התחל שיעור' : 'המשך שיעור ומקרים'}
            </span>
          </button>
        </div>
      )}

      {/* Review Due Today (SRS) */}
      <div className="card">
        <div className="row-between">
          <div className="row-gap">
            <Brain size={18} color="#007AFF" />
            <h2 className="card-title" style={{ margin: 0 }}>
              חזרה מתוזמנת להיום
            </h2>
          </div>
          <span className={`pill ${dueQuestions.length > 0 ? 'pill-orange' : 'pill-gray'}`}>
            {formatCountHe(dueQuestions.length, 'ממתינה', 'ממתינות')}
          </span>
        </div>
        <p className="muted" style={{ marginTop: 8 }}>
          חזרה במרווחים של 1, 3, 7, 14 ו-30 ימים.
          {priorityCount > 0 &&
            ` יש ${formatCountHe(priorityCount, 'שאלה', 'שאלות')} בעדיפות עליונה (ביטחון גבוה + טעות).`}
        </p>
        <button
          type="button"
          className="btn btn-secondary btn-block"
          disabled={dueQuestions.length === 0}
          onClick={onStartReviewDue}
        >
          <span>
            {dueQuestions.length > 0
              ? `תרגל ${formatCountHe(dueQuestions.length, 'שאלה', 'שאלות')} לחזרה היום`
              : 'אין שאלות שממתינות לחזרה היום'}
          </span>
        </button>
      </div>

      {/* Practice What I Learned */}
      <div className="card">
        <div className="row-gap" style={{ marginBottom: 8 }}>
          <Sparkles size={18} color="#007AFF" />
          <h2 className="card-title" style={{ margin: 0 }}>
            תרגול החומר שכבר למדת
          </h2>
        </div>
        <p className="muted" style={{ marginTop: 0 }}>
          בחר תרגול ממוקד בנושא אחד או מצב מעורב (Interleaving) עם קושי מותאם בהדרגה.
        </p>
        <div className="stack">
          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={() => onStartPractice('blocked', true)}
          >
            <ArrowLeft size={17} />
            <span>תרגול סעיפים שנלמדו בלבד (ממוקד נושא)</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={() => onStartPractice('interleaved', false)}
          >
            <Shuffle size={17} />
            <span>תרגול מעורב (Interleaving) — כל השאלות המוכנות</span>
          </button>
        </div>
      </div>

      {/* How This App Teaches */}
      <div className="card">
        <button
          type="button"
          className="btn btn-ghost btn-block"
          onClick={onOpenHowItTeaches}
        >
          <Info size={18} />
          <span>איך האפליקציה מלמדת? (עקרונות מבוססי מחקר)</span>
        </button>
      </div>
    </div>
  );
}
