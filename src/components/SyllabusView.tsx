import { useState } from 'react';
import { CheckCircle2, Clock3, ChevronLeft } from 'lucide-react';
import { SyllabusEntry, TopicContent } from '../types/content';
import { BidiText } from './BidiText';

interface SyllabusViewProps {
  entries: SyllabusEntry[];
  topicMap: Record<string, TopicContent>;
  onOpenTopic: (topicId: string) => void;
}

export function SyllabusView({ entries, topicMap, onOpenTopic }: SyllabusViewProps) {
  const [filter, setFilter] = useState<'all' | 'guideline' | 'nelson'>('all');

  const filtered = entries.filter((e) => (filter === 'all' ? true : e.category === filter));
  const readyCount = entries.filter((e) => e.status === 'ready').length;

  return (
    <div>
      <div className="card">
        <div className="row-between">
          <h2 className="card-title" style={{ margin: 0 }}>
            מפת הסילבוס (29 חלקי נלסון + 26 הנחיות)
          </h2>
          <span className="pill pill-blue">
            {readyCount}/{entries.length} מוכנים
          </span>
        </div>
        <p className="muted" style={{ marginBottom: 0, marginTop: 6 }}>
          כל נושא מוכן פתוח לתרגול חופשי בכל עת, ומופיע בסדר המדויק של קובצי המקור.
        </p>
      </div>

      <div className="segmented">
        <button
          type="button"
          className={`seg-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          הכול ({entries.length})
        </button>
        <button
          type="button"
          className={`seg-btn ${filter === 'guideline' ? 'active' : ''}`}
          onClick={() => setFilter('guideline')}
        >
          הנחיות קליניות (26)
        </button>
        <button
          type="button"
          className={`seg-btn ${filter === 'nelson' ? 'active' : ''}`}
          onClick={() => setFilter('nelson')}
        >
          נלסון 22 (29)
        </button>
      </div>

      <div className="stack">
        {filtered.map((entry) => {
          const ready = entry.status === 'ready' && Boolean(topicMap[entry.id]);
          const topic = topicMap[entry.id];
          return (
            <div key={entry.id} className="card" style={{ marginBottom: 0 }}>
              <div className="row-between">
                <span className="pill pill-gray">{entry.number}</span>
                {ready ? (
                  <span className="pill pill-green">
                    <CheckCircle2 size={13} />
                    <span>מוכן בפיילוט</span>
                  </span>
                ) : (
                  <span className="pill pill-gray">
                    <Clock3 size={13} />
                    <span>שלב הבא</span>
                  </span>
                )}
              </div>

              <div style={{ fontWeight: 700, marginTop: 8 }}>
                <BidiText text={entry.titleHe} />
              </div>
              <div className="muted ltr" style={{ textAlign: 'right', fontSize: '0.82rem' }}>
                {entry.titleEn}
              </div>
              <div className="muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>
                <BidiText text={entry.pagesInfo} />
                {entry.chaptersCount ? ` • ${entry.chaptersCount} פרקים` : ''}
              </div>

              {ready && topic && (
                <button
                  type="button"
                  className="btn btn-secondary btn-block"
                  style={{ marginTop: 10 }}
                  onClick={() => onOpenTopic(entry.id)}
                >
                  <span>
                    פתח נושא ({topic.lessonSections.length} סעיפים • {topic.cases.length} מקרים •{' '}
                    {topic.questions.length} שאלות)
                  </span>
                  <ChevronLeft size={17} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
