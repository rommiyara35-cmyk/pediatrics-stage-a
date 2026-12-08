import { ChangeEvent, useRef, useState } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import { AppProgressState, SyllabusEntry, TopicContent } from '../types/content';
import { getTopicStrength } from '../engine/srs';
import { validateImportedState } from '../engine/storage';

interface ProgressViewProps {
  state: AppProgressState;
  entries: SyllabusEntry[];
  readyTopics: TopicContent[];
  onImportState: (next: AppProgressState) => void;
  onResetState: () => void;
}

export function ProgressView({
  state,
  entries,
  readyTopics,
  onImportState,
  onResetState,
}: ProgressViewProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pediatrics-stage-a-progress-${state.dailyMission.date}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('קובץ ההתקדמות יוצא בהצלחה.');
  };

  const handleImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = validateImportedState(text);
    if (!parsed) {
      setStatusMsg('שגיאה: הקובץ אינו בפורמט תקין.');
      return;
    }
    onImportState(parsed);
    setStatusMsg('ההתקדמות יובאה בהצלחה.');
    e.target.value = '';
  };

  const totalAnswered = Object.keys(state.questionProgress).length;
  const priorityItems = Object.values(state.questionProgress).filter((q) => q.priorityReview);

  return (
    <div>
      {/* Weak-to-strong heat map */}
      <div className="card">
        <h2 className="card-title">מפת חוזק (חלש ← חזק)</h2>
        <p className="muted" style={{ marginTop: 0 }}>
          מבוססת על דיוק, חזרה מרווחת וזיהוי טעויות בביטחון גבוה ({totalAnswered} שאלות נענו,{' '}
          {priorityItems.length} בעדיפות עליונה).
        </p>

        <div className="heatmap-grid">
          {readyTopics.map((topic) => {
            const strength = getTopicStrength(state, topic);
            let bg = 'var(--surface-muted)';
            let label = 'טרם תורגל';
            if (strength.accuracy !== null) {
              if (strength.accuracy >= 80 && strength.priorityCount === 0) {
                bg = 'var(--green-soft)';
                label = `חזק (${strength.accuracy}%)`;
              } else if (strength.accuracy >= 55) {
                bg = 'var(--orange-soft)';
                label = `בינוני (${strength.accuracy}%)`;
              } else {
                bg = 'var(--red-soft)';
                label = `דורש חיזוק (${strength.accuracy}%)`;
              }
            }
            return (
              <div key={topic.id} className="heat-cell" style={{ background: bg }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{topic.number}</div>
                <div style={{ fontSize: '0.82rem', marginTop: 2 }}>{topic.titleHe}</div>
                <div style={{ fontWeight: 700, fontSize: '0.82rem', marginTop: 6 }}>{label}</div>
                {strength.priorityCount > 0 && (
                  <div style={{ fontSize: '0.76rem', color: '#b81d13', marginTop: 2 }}>
                    {strength.priorityCount} טעויות בביטחון גבוה
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Honest Coverage Table */}
      <div className="card">
        <h2 className="card-title">טבלת כיסוי אמיתית (Coverage Table)</h2>
        <div className="table-scroll">
          <table className="clean-table">
            <thead>
              <tr>
                <th>נושא</th>
                <th>שיעור</th>
                <th>מקרים</th>
                <th>שאלות</th>
                <th>חסר / פערים</th>
              </tr>
            </thead>
            <tbody>
              {readyTopics.map((t) => (
                <tr key={t.id}>
                  <td>
                    <strong>{t.number}</strong>
                    <div className="muted" style={{ fontSize: '0.78rem' }}>
                      {t.titleHe}
                    </div>
                  </td>
                  <td>{t.lessonSections.length} סעיפים</td>
                  <td>{t.cases.length}</td>
                  <td>{t.questions.length}</td>
                  <td>{t.missingFromSources.length} פריטים מסומנים</td>
                </tr>
              ))}
              {entries.length - readyTopics.length > 0 && (
                <tr>
                  <td>
                    <strong>שאר הסילבוס</strong>
                    <div className="muted" style={{ fontSize: '0.78rem' }}>
                      {entries.length - readyTopics.length} נושאים בהכנה
                    </div>
                  </td>
                  <td>0</td>
                  <td>0</td>
                  <td>0</td>
                  <td>טרם הושלם</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Export / Import */}
      <div className="card">
        <h2 className="card-title">גיבוי והעברת התקדמות (שמירה מקומית בלבד)</h2>
        <div className="stack">
          <button type="button" className="btn btn-secondary btn-block" onClick={handleExport}>
            <Download size={17} />
            <span>ייצוא התקדמות לקובץ JSON</span>
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={17} />
            <span>ייבוא התקדמות מקובץ JSON</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={handleImport}
          />

          {!confirmReset ? (
            <button
              type="button"
              className="btn btn-ghost btn-block"
              style={{ color: 'var(--red)' }}
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw size={17} />
              <span>איפוס התקדמות מקומית</span>
            </button>
          ) : (
            <div className="row-gap">
              <button
                type="button"
                className="btn btn-primary btn-block"
                style={{ background: 'var(--red)', borderColor: 'var(--red)' }}
                onClick={() => {
                  onResetState();
                  setConfirmReset(false);
                  setStatusMsg('נתוני ההתקדמות המקומיים אופסו.');
                }}
              >
                <span>אישור איפוס מלא</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-block"
                onClick={() => setConfirmReset(false)}
              >
                <span>ביטול</span>
              </button>
            </div>
          )}
        </div>

        {statusMsg && (
          <div className="alert-banner alert-blue" style={{ marginTop: 10 }}>
            {statusMsg}
          </div>
        )}
      </div>
    </div>
  );
}
