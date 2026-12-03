import { useState } from 'react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { ConfidenceLevel, MCQ } from '../types/content';
import { BidiText, formatCountHe } from './BidiText';
import { SourceBadge } from './SourceBadge';

interface QuestionSessionProps {
  title: string;
  initialQueue: MCQ[];
  questionPool: MCQ[];
  onRecordAnswer: (question: MCQ, isCorrect: boolean, confidence: ConfidenceLevel, elapsedSec: number) => void;
  onExit: () => void;
}

const LETTERS = ['א', 'ב', 'ג', 'ד'] as const;

const DIFF_HE: Record<MCQ['difficulty'], string> = {
  easy: 'קל',
  medium: 'בינוני',
  hard: 'מתקדם',
};

const TYPE_HE: Record<MCQ['type'], string> = {
  case: 'מקרה קליני',
  recall: 'ידע',
  management: 'ניהול וטיפול',
};

export function QuestionSession({
  title,
  initialQueue,
  questionPool,
  onRecordAnswer,
  onExit,
}: QuestionSessionProps) {
  const [queue, setQueue] = useState<MCQ[]>(initialQueue);
  const [index, setIndex] = useState(0);
  const [confidence, setConfidence] = useState<ConfidenceLevel | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());
  const [sessionStats, setSessionStats] = useState({ total: 0, correct: 0 });
  const [insertedSimilarIds, setInsertedSimilarIds] = useState<string[]>([]);

  if (queue.length === 0 || index >= queue.length) {
    return (
      <div className="card">
        <h2 className="card-title">הסשן הסתיים</h2>
        <p className="muted">
          ענית על {formatCountHe(sessionStats.total, 'שאלה', 'שאלות')}, מתוכן {sessionStats.correct} נכונות.
        </p>
        <button type="button" className="btn btn-primary btn-block" onClick={onExit}>
          חזרה למסך הבית
        </button>
      </div>
    );
  }

  const current = queue[index];
  const answered = selectedOption !== null;
  const isCorrect = answered && selectedOption === current.correctIndex;

  const similarQuestion = questionPool.find((q) => q.id === current.similarQuestionId);
  const canInjectSimilar =
    answered &&
    !isCorrect &&
    similarQuestion &&
    !insertedSimilarIds.includes(similarQuestion.id) &&
    queue[index + 1]?.id !== similarQuestion.id;

  const handleSelectOption = (optIdx: number) => {
    if (!confidence || answered) return;
    setSelectedOption(optIdx);
    const correct = optIdx === current.correctIndex;
    const elapsedSec = Math.max(5, Math.round((Date.now() - startedAt) / 1000));
    setSessionStats((s) => ({
      total: s.total + 1,
      correct: s.correct + (correct ? 1 : 0),
    }));
    onRecordAnswer(current, correct, confidence, elapsedSec);
  };

  const handleNext = (injectSimilar: boolean) => {
    if (injectSimilar && similarQuestion) {
      setQueue((prev) => {
        const copy = [...prev];
        copy.splice(index + 1, 0, similarQuestion);
        return copy;
      });
      setInsertedSimilarIds((prev) => [...prev, similarQuestion.id]);
    }
    setIndex((i) => i + 1);
    setConfidence(null);
    setSelectedOption(null);
    setStartedAt(Date.now());
  };

  return (
    <div>
      <div className="row-between" style={{ marginBottom: 10 }}>
        <button type="button" className="btn btn-ghost" onClick={onExit}>
          <ArrowRight size={17} />
          <span>סיום</span>
        </button>
        <span className="pill pill-blue">
          {index + 1} / {queue.length}
        </span>
      </div>

      <div className="card">
        <div className="row-between" style={{ marginBottom: 8 }}>
          <span className="muted" style={{ fontSize: '0.82rem' }}>
            {title}
          </span>
          <div className="row-gap">
            <span className="pill pill-gray">{DIFF_HE[current.difficulty]}</span>
            <span className="pill pill-gray">{TYPE_HE[current.type]}</span>
          </div>
        </div>

        <div className="muted" style={{ fontSize: '0.78rem', marginBottom: 8 }}>
          סיווג: {current.origin === 'official' ? 'שאלת בחינה רשמית' : 'שאלה שנכתבה ע"י AI מהסילבוס'}
        </div>

        <div style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 14 }}>
          <BidiText text={current.stem} />
        </div>

        {/* Confidence step BEFORE answering */}
        <div className="card-muted" style={{ marginBottom: 12 }}>
          <div style={{ fontWeight: 600, fontSize: '0.86rem', marginBottom: 8 }}>
            שלב א׳ — מהי רמת הביטחון שלך לפני המענה?
          </div>
          <div className="segmented" style={{ marginBottom: 0 }}>
            {(
              [
                ['low', 'ניחוש / נמוכה'],
                ['medium', 'בינונית'],
                ['high', 'גבוהה'],
              ] as Array<[ConfidenceLevel, string]>
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                disabled={answered}
                className={`seg-btn ${confidence === val ? 'active' : ''}`}
                onClick={() => setConfidence(val)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {/* Options */}
        <div className="stack">
          {current.options.map((opt, idx) => {
            let cls = 'option-btn';
            if (answered) {
              if (idx === current.correctIndex) cls += ' correct';
              else if (idx === selectedOption) cls += ' wrong';
            }
            return (
              <button
                key={idx}
                type="button"
                className={cls}
                disabled={!confidence || answered}
                onClick={() => handleSelectOption(idx)}
              >
                <span className="option-letter">{LETTERS[idx]}</span>
                <span>
                  <BidiText text={opt} />
                </span>
              </button>
            );
          })}
        </div>

        {!confidence && (
          <p className="muted" style={{ marginBottom: 0, marginTop: 10, fontSize: '0.84rem' }}>
            בחר רמת ביטחון כדי לפתוח את אפשרויות התשובה.
          </p>
        )}

        {/* Elaborative Feedback AFTER answering */}
        {answered && (
          <div style={{ marginTop: 14 }}>
            <div className={`alert-banner ${isCorrect ? 'alert-green' : 'alert-red'}`}>
              <strong>
                {isCorrect
                  ? 'תשובה נכונה!'
                  : confidence === 'high'
                    ? 'שגיאה בביטחון גבוה (תתוזמן בעדיפות עליונה לחזרה):'
                    : 'תשובה לא נכונה:'}
              </strong>{' '}
              <BidiText text={current.explanation} />
            </div>

            <div className="card-muted" style={{ marginTop: 10 }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 4 }}>
                הסבר לכל אחת מהאפשרויות:
              </div>
              <ul className="bullet-list" style={{ marginTop: 0, fontSize: '0.86rem' }}>
                {current.distractorExplanations.map((exp, idx) => (
                  <li key={idx}>
                    <strong>{LETTERS[idx]}:</strong> <BidiText text={exp} />
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ marginTop: 10 }}>
              <SourceBadge source={current.source} />
            </div>

            {!isCorrect && (
              <div className="alert-banner alert-orange" style={{ marginTop: 12 }}>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>לימוד מחדש קצר (Re-teach):</div>
                <div>
                  <BidiText text={current.reteachSummary} />
                </div>
              </div>
            )}

            <div className="stack" style={{ marginTop: 12 }}>
              {canInjectSimilar && (
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={() => handleNext(true)}
                >
                  <RefreshCw size={17} />
                  <span>תרגל מיד שאלה דומה חדשה</span>
                </button>
              )}
              <button
                type="button"
                className={`btn btn-block ${canInjectSimilar ? 'btn-secondary' : 'btn-primary'}`}
                onClick={() => handleNext(false)}
              >
                <span>{index + 1 < queue.length ? 'לשאלה הבאה' : 'סיום הסשן'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
