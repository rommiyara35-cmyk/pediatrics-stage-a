import { useEffect, useRef, useState } from 'react';
import { Timer, Play, CheckCircle2 } from 'lucide-react';
import { ExamAttempt, MCQ, TopicContent } from '../types/content';
import { BidiText } from './BidiText';
import { SourceBadge } from './SourceBadge';

interface ExamSimulatorViewProps {
  readyTopics: TopicContent[];
  onSaveAttempt: (attempt: ExamAttempt) => void;
}

const LETTERS = ['א', 'ב', 'ג', 'ד'] as const;

export function ExamSimulatorView({ readyTopics, onSaveAttempt }: ExamSimulatorViewProps) {
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>(() =>
    readyTopics.map((t) => t.id)
  );
  const [questionLimit, setQuestionLimit] = useState<number>(10);
  const [minutesPerExam, setMinutesPerExam] = useState<number>(12);

  const [activeExam, setActiveExam] = useState<{
    questions: MCQ[];
    answers: Record<string, number>;
    currentIdx: number;
    secondsLeft: number;
    totalSeconds: number;
    finished: boolean;
  } | null>(null);

  const savedExamRef = useRef(false);

  const buildAndSaveAttempt = (exam: NonNullable<typeof activeExam>) => {
    if (savedExamRef.current) return;
    savedExamRef.current = true;
    const perTopic: Record<string, { total: number; correct: number }> = {};
    let correctCount = 0;

    for (const q of exam.questions) {
      if (!perTopic[q.topicId]) perTopic[q.topicId] = { total: 0, correct: 0 };
      perTopic[q.topicId].total += 1;
      if (exam.answers[q.id] === q.correctIndex) {
        perTopic[q.topicId].correct += 1;
        correctCount += 1;
      }
    }

    onSaveAttempt({
      id: `exam-${Date.now()}`,
      createdAt: new Date().toISOString(),
      topicIds: [...selectedTopicIds],
      totalQuestions: exam.questions.length,
      correctCount,
      durationSeconds: exam.totalSeconds - exam.secondsLeft,
      perTopic,
    });
  };

  useEffect(() => {
    if (!activeExam || activeExam.finished) return;
    const id = window.setInterval(() => {
      setActiveExam((prev) => {
        if (!prev || prev.finished) return prev;
        if (prev.secondsLeft <= 1) {
          return { ...prev, secondsLeft: 0, finished: true };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeExam?.finished, Boolean(activeExam)]);

  useEffect(() => {
    if (activeExam?.finished && !savedExamRef.current) {
      buildAndSaveAttempt(activeExam);
    }
  }, [activeExam]);

  const toggleTopic = (id: string) => {
    setSelectedTopicIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const startExam = () => {
    const pool = readyTopics
      .filter((t) => selectedTopicIds.includes(t.id))
      .flatMap((t) => t.questions);
    if (pool.length === 0) return;

    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const chosen = shuffled.slice(0, Math.min(questionLimit, shuffled.length));
    const totalSeconds = minutesPerExam * 60;
    savedExamRef.current = false;
    setActiveExam({
      questions: chosen,
      answers: {},
      currentIdx: 0,
      secondsLeft: totalSeconds,
      totalSeconds,
      finished: false,
    });
  };

  const finishExam = () => {
    if (!activeExam || activeExam.finished) return;
    buildAndSaveAttempt(activeExam);
    setActiveExam((prev) => (prev ? { ...prev, finished: true } : null));
  };

  if (!activeExam) {
    const availableCount = readyTopics
      .filter((t) => selectedTopicIds.includes(t.id))
      .reduce((s, t) => s + t.questions.length, 0);

    return (
      <div>
        <div className="card">
          <div className="row-gap" style={{ marginBottom: 8 }}>
            <Timer size={19} color="#007AFF" />
            <h2 className="card-title" style={{ margin: 0 }}>
              סימולטור בחינה (שלב א׳)
            </h2>
          </div>
          <p className="muted" style={{ marginTop: 0 }}>
            מבחן עם טיימר וללא משוב מיידי — הציון, הפירוט לפי נושא והסברי המקור מוצגים בסיום.
          </p>

          <div className="row-between" style={{ marginBottom: 8 }}>
            <span style={{ fontWeight: 600 }}>בחירת נושאים מוכנים ({selectedTopicIds.length}/{readyTopics.length}):</span>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ padding: '4px 10px', fontSize: '0.82rem' }}
              onClick={() =>
                setSelectedTopicIds((prev) =>
                  prev.length === readyTopics.length ? [] : readyTopics.map((t) => t.id)
                )
              }
            >
              {selectedTopicIds.length === readyTopics.length ? 'נקה הכול' : 'בחר הכול'}
            </button>
          </div>
          <div className="stack" style={{ marginBottom: 14 }}>
            {readyTopics.map((t) => {
              const checked = selectedTopicIds.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`option-btn ${checked ? 'selected' : ''}`}
                  onClick={() => toggleTopic(t.id)}
                >
                  <CheckCircle2 size={18} color={checked ? '#007AFF' : '#AEAEB2'} />
                  <span>
                    {t.number}: <BidiText text={t.titleHe} /> ({t.questions.length} שאלות)
                  </span>
                </button>
              );
            })}
          </div>

          <div className="row-between" style={{ marginBottom: 12 }}>
            <label>
              מספר שאלות:{' '}
              <select
                value={questionLimit}
                onChange={(e) => setQuestionLimit(Number(e.target.value))}
              >
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={20}>20</option>
              </select>
            </label>
            <label>
              זמן (דקות):{' '}
              <select
                value={minutesPerExam}
                onChange={(e) => setMinutesPerExam(Number(e.target.value))}
              >
                <option value={10}>10</option>
                <option value={12}>12</option>
                <option value={20}>20</option>
                <option value={30}>30</option>
              </select>
            </label>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-block"
            disabled={availableCount === 0}
            onClick={startExam}
          >
            <Play size={17} />
            <span>התחל מבחן ({Math.min(questionLimit, availableCount)} שאלות)</span>
          </button>
        </div>
      </div>
    );
  }

  if (activeExam.finished) {
    const correctTotal = activeExam.questions.filter(
      (q) => activeExam.answers[q.id] === q.correctIndex
    ).length;
    const scorePct = Math.round((correctTotal / activeExam.questions.length) * 100);

    return (
      <div>
        <div className="card">
          <h2 className="card-title">תוצאות סימולציית בחינה</h2>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--blue)' }}>
            {scorePct}%
          </div>
          <p className="muted" style={{ marginTop: 4 }}>
            {correctTotal} תשובות נכונות מתוך {activeExam.questions.length} שאלות
          </p>

          <div className="card-muted" style={{ marginTop: 10 }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>פירוט לפי נושא:</div>
            {readyTopics
              .filter((t) => selectedTopicIds.includes(t.id))
              .map((t) => {
                const qs = activeExam.questions.filter((q) => q.topicId === t.id);
                if (qs.length === 0) return null;
                const ok = qs.filter((q) => activeExam.answers[q.id] === q.correctIndex).length;
                return (
                  <div key={t.id} className="row-between">
                    <span>{t.number}</span>
                    <strong>
                      {ok}/{qs.length} ({Math.round((ok / qs.length) * 100)}%)
                    </strong>
                  </div>
                );
              })}
          </div>

          <button
            type="button"
            className="btn btn-primary btn-block"
            style={{ marginTop: 12 }}
            onClick={() => setActiveExam(null)}
          >
            בחינה חדשה
          </button>
        </div>

        <div className="stack">
          {activeExam.questions.map((q, idx) => {
            const chosen = activeExam.answers[q.id];
            const ok = chosen === q.correctIndex;
            return (
              <div key={q.id} className="card" style={{ marginBottom: 0 }}>
                <div className="row-between">
                  <span className={`pill ${ok ? 'pill-green' : 'pill-red'}`}>
                    שאלה {idx + 1} • {ok ? 'נכון' : 'שגוי'}
                  </span>
                  <SourceBadge source={q.source} />
                </div>
                <div style={{ fontWeight: 600, marginTop: 8 }}>
                  <BidiText text={q.stem} />
                </div>
                <div className="muted" style={{ marginTop: 6, fontSize: '0.86rem' }}>
                  תשובתך:{' '}
                  {chosen !== undefined ? (
                    <>
                      {LETTERS[chosen]}. <BidiText text={q.options[chosen]} />
                    </>
                  ) : (
                    'לא נענתה'
                  )}
                </div>
                <div style={{ marginTop: 4, fontSize: '0.86rem' }}>
                  <strong>תשובה נכונה:</strong> {LETTERS[q.correctIndex]}.{' '}
                  <BidiText text={q.options[q.correctIndex]} />
                </div>
                <div className="muted" style={{ marginTop: 6, fontSize: '0.85rem' }}>
                  <BidiText text={q.explanation} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const q = activeExam.questions[activeExam.currentIdx];
  const mins = String(Math.floor(activeExam.secondsLeft / 60)).padStart(2, '0');
  const secs = String(activeExam.secondsLeft % 60).padStart(2, '0');
  const chosen = activeExam.answers[q.id];

  return (
    <div>
      <div className="row-between" style={{ marginBottom: 10 }}>
        <span className="pill pill-blue">
          שאלה {activeExam.currentIdx + 1} / {activeExam.questions.length}
        </span>
        <span className="pill pill-orange ltr">
          {mins}:{secs}
        </span>
      </div>

      <div className="card">
        <div style={{ fontWeight: 600, marginBottom: 14 }}>
          <BidiText text={q.stem} />
        </div>
        <div className="stack">
          {q.options.map((opt, oIdx) => (
            <button
              key={oIdx}
              type="button"
              className={`option-btn ${chosen === oIdx ? 'selected' : ''}`}
              onClick={() =>
                setActiveExam((prev) =>
                  prev ? { ...prev, answers: { ...prev.answers, [q.id]: oIdx } } : null
                )
              }
            >
              <span className="option-letter">{LETTERS[oIdx]}</span>
              <span>
                <BidiText text={opt} />
              </span>
            </button>
          ))}
        </div>

        <div className="row-between" style={{ marginTop: 14 }}>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={activeExam.currentIdx === 0}
            onClick={() =>
              setActiveExam((prev) =>
                prev ? { ...prev, currentIdx: prev.currentIdx - 1 } : null
              )
            }
          >
            הקודמת
          </button>

          {activeExam.currentIdx + 1 < activeExam.questions.length ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                setActiveExam((prev) =>
                  prev ? { ...prev, currentIdx: prev.currentIdx + 1 } : null
                )
              }
            >
              הבאה
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={finishExam}>
              הגש מבחן
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
