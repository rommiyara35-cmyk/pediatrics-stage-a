import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { SourceCitation } from '../types/content';
import { BidiText } from './BidiText';

interface SourceBadgeProps {
  source: SourceCitation;
  label?: string;
}

export function SourceBadge({ source, label = 'מקור' }: SourceBadgeProps) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        type="button"
        className="source-btn"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
      >
        <BookOpen size={14} />
        <span>{label}</span>
        {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
      </button>

      {open && (
        <div className="source-box">
          <div>
            <strong>קובץ:</strong> <span className="ltr">{source.file}</span>
          </div>
          <div>
            <strong>עמוד / מיקום:</strong> <BidiText text={source.page} />
          </div>
          <div>
            <strong>סעיף:</strong> <BidiText text={source.section} />
          </div>
          {source.quote && (
            <div className="source-quote">
              <strong>ציטוט מהמקור:</strong> ״<BidiText text={source.quote} />״
            </div>
          )}
        </div>
      )}
    </div>
  );
}
