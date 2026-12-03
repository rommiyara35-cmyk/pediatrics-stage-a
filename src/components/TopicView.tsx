import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Play,
  Stethoscope,
} from 'lucide-react';
import { AppProgressState, ClinicalCase, TopicContent } from '../types/content';
import { BidiText } from './BidiText';
import { SourceBadge } from './SourceBadge';

interface TopicViewProps {
  topic: TopicContent;
  state: AppProgressState;
  onBack: () => void;
  onToggleSectionDone: (topicId: string, sectionId: string) => void;
  onMarkCaseDone: (topicId: string, caseId: string) => void;
  onStartTopicPractice: (topicId: string, onlyTaught: boolean) => void;
}

export function TopicView({
  topic,
  state,
  onBack,
  onToggleSectionDone,
  onMarkCaseDone,
  onStartTopicPractice,
}: TopicViewProps) {
  const [tab, setTab] = useState<'lesson' | 'cases' | 'practice'>('lesson');
  const completedSections = state.topicProgress[topic.id]?.completedSectionIds ?? [];
  const completedCases = state.topicProgress[topic.id]?.completedCaseIds ?? [];

  return (
    <div>
      <button type="button" className="btn btn-ghost" onClick={onBack} style={{ marginBottom: 10 }}>
        <ArrowRight size={17} />
        <span>חזרה לסילבוס</span>
      </button>

      <div className="card">
        <span className="pill pill-blue">{topic.number}</span>
        <h2 className="card-title" style={{ marginTop: 8 }}>
          <BidiText text={topic.titleHe} />
        </h2>
        <div className="muted" style={{ fontSize: '0.82rem' }}>
          מקורות: {topic.sourceFiles.join(' | ')}
        </div>
      </div>

      <div className="segmented">
        <button
          type="button"
          className={`seg-btn ${tab === 'lesson' ? 'active' : ''}`}
          onClick={() => setTab('lesson')}
        >
          שיעור ({completedSections.length}/{topic.lessonSections.length})
        </button>
        <button
          type="button"
          className={`seg-btn ${tab === 'cases' ? 'active' : ''}`}
          onClick={() => setTab('cases')}
        >
          מקרים ({completedCases.length}/{topic.cases.length})
        </button>
        <button
          type="button"
          className={`seg-btn ${tab === 'practice' ? 'active' : ''}`}
          onClick={() => setTab('practice')}
        >
          שאלות ({topic.questions.length})
        </button>
      </div>

      {tab === 'lesson' && (
        <div>
          {topic.lessonSections.map((sec, idx) => {
            const isDone = completedSections.includes(sec.id);
            return (
              <div key={sec.id} className="card">
                <div className="row-between">
                  <span className="pill pill-gray">
                    סעיף {idx + 1} מתוך {topic.lessonSections.length}
                  </span>
                  <SourceBadge source={sec.source} />
                </div>

                <h3 className="card-title" style={{ marginTop: 10 }}>
                  <BidiText text={sec.title} />
                </h3>

                <ul className="bullet-list">
                  {sec.summaryPoints.map((pt, i) => (
                    <li key={i}>
                      <BidiText text={pt} />
                    </li>
                  ))}
                </ul>

                {sec.keyNumbers && sec.keyNumbers.length > 0 && (
                  <div className="card-muted" style={{ marginTop: 10 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.86rem', marginBottom: 4 }}>
                      מספרים וחתכים מהמקור:
                    </div>
                    <ul className="bullet-list" style={{ marginTop: 0 }}>
                      {sec.keyNumbers.map((kn, i) => (
                        <li key={i} style={{ fontSize: '0.86rem' }}>
                          <BidiText text={kn} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {sec.clinicalPearl && (
                  <div className="alert-banner alert-blue" style={{ marginTop: 10 }}>
                    <strong>פנינה קלינית: </strong>
                    <BidiText text={sec.clinicalPearl} />
                  </div>
                )}

                <button
                  type="button"
                  className={`btn btn-block ${isDone ? 'btn-secondary' : 'btn-primary'}`}
                  style={{ marginTop: 12 }}
                  onClick={() => onToggleSectionDone(topic.id, sec.id)}
                >
                  <CheckCircle2 size={17} />
                  <span>{isDone ? 'נלמד (סומן לסינון שאלות)' : 'סמן סעיף זה כנלמד'}</span>
                </button>
              </div>
            );
          })}

          {topic.conflicts.length > 0 && (
            <div className="card">
              <div className="row-gap" style={{ marginBottom: 8 }}>
                <AlertTriangle size={18} color="#FF9500" />
                <h3 className="card-title" style={{ margin: 0 }}>
                  הבדלים בין המקורות (הנחיה 2 מול נלסון 22)
                </h3>
              </div>
              <div className="stack">
                {topic.conflicts.map((c, i) => (
                  <div key={i} className="alert-banner alert-orange">
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>
                      <BidiText text={c.topic} />
                    </div>
                    <div>
                      <strong>{c.sourceA}:</strong> <BidiText text={c.claimA} />
                    </div>
                    <div style={{ marginTop: 4 }}>
                      <strong>{c.sourceB}:</strong> <BidiText text={c.claimB} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {topic.missingFromSources.length > 0 && (
            <div className="card">
              <h3 className="card-title">חסר במקורות (לא הומצאו נתונים)</h3>
              <ul className="bullet-list muted">
                {topic.missingFromSources.map((m, i) => (
                  <li key={i}>
                    <BidiText text={m} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {tab === 'cases' && (
        <div>
          {topic.cases.map((c) => (
            <CaseCard
              key={c.id}
              clinicalCase={c}
              completed={completedCases.includes(c.id)}
              onComplete={() => onMarkCaseDone(topic.id, c.id)}
            />
          ))}
        </div>
      )}

      {tab === 'practice' && (
        <div className="card">
          <h3 className="card-title">תרגול שאלות בנושא זה</h3>
          <p className="muted">
            {completedSections.length > 0
              ? `סומנו ${completedSections.length} מתוך ${topic.lessonSections.length} סעיפי שיעור כנלמדים.`
              : 'מומלץ לקרוא קודם את סעיפי השיעור כדי לתרגל רק מה שכבר נלמד.'}
          </p>
          <div className="stack">
            <button
              type="button"
              className="btn btn-primary btn-block"
              disabled={completedSections.length === 0}
              onClick={() => onStartTopicPractice(topic.id, true)}
            >
              <Play size={17} />
              <span>תרגל שאלות מהסעיפים שנלמדו בלבד</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-block"
              onClick={() => onStartTopicPractice(topic.id, false)}
            >
              <Play size={17} />
              <span>תרגל את כל {topic.questions.length} השאלות בנושא</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function CaseCard({
  clinicalCase,
  completed,
  onComplete,
}: {
  clinicalCase: ClinicalCase;
  completed: boolean;
  onComplete: () => void;
}) {
  const [rankedIds, setRankedIds] = useState<string[]>(() => {
    // Deterministic non-ideal initial order so user actively ranks
    const ids = clinicalCase.differentials.map((d) => d.id);
    return ids.length >= 2 ? [ids[ids.length - 1], ...ids.slice(0, ids.length - 1)] : ids;
  });
  const [diffSubmitted, setDiffSubmitted] = useState(false);
  const [stepAnswers, setStepAnswers] = useState<Record<string, number>>({});

  const moveItem = (index: number, delta: -1 | 1) => {
    if (diffSubmitted) return;
    const next = [...rankedIds];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setRankedIds(next);
  };

  const diffById = Object.fromEntries(clinicalCase.differentials.map((d) => [d.id, d]));
  const allStepsAnswered = clinicalCase.treatmentSteps.every(
    (s) => stepAnswers[s.id] !== undefined
  );

  return (
    <div className="card">
      <div className="row-between">
        <div className="row-gap">
          <Stethoscope size={17} color="#007AFF" />
          <span className="pill pill-blue">מקרה קליני</span>
        </div>
        <SourceBadge source={clinicalCase.source} />
      </div>

      <h3 className="card-title" style={{ marginTop: 8 }}>
        <BidiText text={clinicalCase.title} />
      </h3>

      <div className="card-muted stack" style={{ gap: 6, fontSize: '0.9rem' }}>
        <div>
          <strong>גיל:</strong> <BidiText text={clinicalCase.vignette.age} />
        </div>
        <div>
          <strong>התייצגות:</strong> <BidiText text={clinicalCase.vignette.presentation} />
        </div>
        <div>
          <strong>אנמנזה:</strong> <BidiText text={clinicalCase.vignette.history} />
        </div>
        <div>
          <strong>בדיקה גופנית:</strong> <BidiText text={clinicalCase.vignette.exam} />
        </div>
        <div>
          <strong>מעבדה ודימות:</strong> <BidiText text={clinicalCase.vignette.labsImaging} />
        </div>
      </div>

      {/* Differential Ranking Step */}
      <div style={{ marginTop: 14 }}>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>שלב 1 — אבחנה מבדלת</div>
        <p className="muted" style={{ marginTop: 0, marginBottom: 8 }}>
          <BidiText text={clinicalCase.differentialPrompt} />
        </p>

        <div className="stack">
          {rankedIds.map((id, idx) => {
            const item = diffById[id];
            const isExactMatch = diffSubmitted && item.idealRank === idx + 1;
            return (
              <div
                key={id}
                className="card-muted"
                style={{
                  borderColor: diffSubmitted
                    ? isExactMatch
                      ? 'rgba(52,199,89,0.5)'
                      : 'rgba(255,149,0,0.4)'
                    : undefined,
                }}
              >
                <div className="row-between">
                  <div>
                    <span className="pill pill-gray" style={{ marginLeft: 6 }}>
                      הדירוג שלך: {idx + 1}
                    </span>
                    <strong>
                      <BidiText text={item.diagnosis} />
                    </strong>
                  </div>
                  {!diffSubmitted && (
                    <div className="rank-controls">
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="העלה דירוג"
                        onClick={() => moveItem(idx, -1)}
                        disabled={idx === 0}
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="הורד דירוג"
                        onClick={() => moveItem(idx, 1)}
                        disabled={idx === rankedIds.length - 1}
                      >
                        <ArrowDown size={15} />
                      </button>
                    </div>
                  )}
                </div>

                {diffSubmitted && (
                  <div style={{ marginTop: 8, fontSize: '0.86rem' }}>
                    <div className="pill pill-blue" style={{ marginBottom: 6 }}>
                      דירוג מומלץ: {item.idealRank}
                    </div>
                    <div>
                      <strong>למה מתאים:</strong> <BidiText text={item.fitsReason} />
                    </div>
                    <div style={{ marginTop: 4 }}>
                      <strong>למה פחות מתאים / הסתייגות:</strong> <BidiText text={item.againstReason} />
                    </div>
                    <div style={{ marginTop: 6 }}>
                      <SourceBadge source={item.source} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!diffSubmitted && (
          <button
            type="button"
            className="btn btn-secondary btn-block"
            style={{ marginTop: 10 }}
            onClick={() => setDiffSubmitted(true)}
          >
            בדוק דירוג אבחנה מבדלת
          </button>
        )}
      </div>

      {/* Treatment Reasoning Steps */}
      <div style={{ marginTop: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>שלב 2 — ניהול וטיפול</div>
        <div className="stack">
          {clinicalCase.treatmentSteps.map((step, sIdx) => {
            const chosen = stepAnswers[step.id];
            const answered = chosen !== undefined;
            return (
              <div key={step.id} className="card-muted">
                <div style={{ fontWeight: 600, marginBottom: 8 }}>
                  החלטה {sIdx + 1}: <BidiText text={step.prompt} />
                </div>
                <div className="stack">
                  {step.options.map((opt, oIdx) => {
                    const isSelected = chosen === oIdx;
                    const isRight = step.correctIndex === oIdx;
                    let cls = 'option-btn';
                    if (answered) {
                      if (isRight) cls += ' correct';
                      else if (isSelected) cls += ' wrong';
                    }
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        className={cls}
                        disabled={answered}
                        onClick={() =>
                          setStepAnswers((prev) => ({ ...prev, [step.id]: oIdx }))
                        }
                      >
                        <span className="option-letter">{['א', 'ב', 'ג', 'ד'][oIdx]}</span>
                        <span>
                          <BidiText text={opt} />
                        </span>
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div style={{ marginTop: 10, fontSize: '0.86rem' }}>
                    <div
                      className={`alert-banner ${
                        chosen === step.correctIndex ? 'alert-green' : 'alert-red'
                      }`}
                    >
                      <strong>
                        {chosen === step.correctIndex ? 'החלטה נכונה: ' : 'הסבר: '}
                      </strong>
                      <BidiText text={step.explanation} />
                    </div>
                    <ul className="bullet-list" style={{ marginTop: 8 }}>
                      {step.optionExplanations.map((oe, i) => (
                        <li key={i}>
                          <strong>{['א', 'ב', 'ג', 'ד'][i]}:</strong> <BidiText text={oe} />
                        </li>
                      ))}
                    </ul>
                    <div style={{ marginTop: 6 }}>
                      <SourceBadge source={step.source} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Follow-up & Complications */}
      {diffSubmitted && allStepsAnswered && (
        <div className="alert-banner alert-blue" style={{ marginTop: 14 }}>
          <div>
            <strong>מעקב לאחר הטיפול:</strong> <BidiText text={clinicalCase.followUpSummary} />
          </div>
          <div style={{ marginTop: 6 }}>
            <strong>סיבוכים עיקריים:</strong> <BidiText text={clinicalCase.complicationsSummary} />
          </div>
          <button
            type="button"
            className={`btn btn-block ${completed ? 'btn-secondary' : 'btn-primary'}`}
            style={{ marginTop: 10 }}
            onClick={onComplete}
          >
            <CheckCircle2 size={17} />
            <span>{completed ? 'המקרה סומן כהושלם' : 'סמן מקרה כהושלם'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
