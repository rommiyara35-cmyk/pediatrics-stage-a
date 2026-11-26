import { ArrowRight } from 'lucide-react';

interface HowItTeachesViewProps {
  onBack: () => void;
}

const PRINCIPLES: Array<{ title: string; body: string }> = [
  {
    title: '1. לימוד לפני בחינה (Teach Before Testing)',
    body: 'כל נושא נפתח בהסבר קצר וממוקד-מקור. מצב "סעיפים שנלמדו בלבד" בודק אותך רק על הסעיפים שכבר סימנת כנלמדים.',
  },
  {
    title: '2. תרגול שליפה (Retrieval Practice)',
    body: 'תמיד עונים קודם, ורק לאחר הבחירה מוצגים התשובה הנכונה, ההסבר והציטוט מהמקור — בלי כרטיסיות שינון (ללא Flashcards).',
  },
  {
    title: '3. חזרה מרווחת (Spaced Repetition)',
    body: 'שאלות מתוזמנות במרווחים של 1, 3, 7, 14 ו-30 ימים לפי ההצלחה שלך, ומרוכזות במסך "חזרה מתוזמנת להיום".',
  },
  {
    title: '4. ערבוב נושאים (Interleaving)',
    body: 'לצד לימוד ממוקד נושא (Blocked), קיים מצב מעורב המערבב סוגי שאלות ונושאים כדי לחדד הבחנה קלינית.',
  },
  {
    title: '5. למידה מבוססת מקרה (Case-Based Learning)',
    body: 'כל נושא כולל תרחישים קליניים במבנה בחינת שלב א׳: גיל, תלונה, אנמנזה, בדיקה גופנית ומעבדה/דימות.',
  },
  {
    title: '6. חשיבה על אבחנה מבדלת (Differential Step)',
    body: 'בכל מקרה אתה מדרג את האבחנות המבדלות, ומקבל נימוק מדוע כל אפשרות מתאימה או פחות מתאימה — מהמקורות בלבד.',
  },
  {
    title: '7. חשיבה טיפולית (Treatment Reasoning)',
    body: 'שלבי ניהול מודרכים: קו ראשון, מעקב, התוויות נגד וסיבוכים לפי ההנחיות הקליניות ולפי נלסון.',
  },
  {
    title: '8. משוב מפורט ותיקון מיידי (Elaborative Feedback)',
    body: 'בכל שאלה מוסבר מדוע כל אחד מהמסיחים שגוי. טעות מפעילה כרטיס לימוד מחדש קצר ושאלה דומה חדשה.',
  },
  {
    title: '9. דירוג ביטחון לפני מענה (Confidence Calibration)',
    body: 'לפני בחירת תשובה מדרגים ביטחון (נמוך / בינוני / גבוה). טעות בביטחון גבוה מקבלת עדיפות עליונה בתור החזרה.',
  },
  {
    title: '10. רמת קושי עולה בהדרגה',
    body: 'ככל שהדיוק בנושא עולה, האפליקציה מעדיפה שאלות בינוניות וקשות יותר.',
  },
  {
    title: '11. סשנים קצרים ללא אשמה',
    body: 'יעד יומי עדין של 10–15 דקות (~10 פריטים), בלי עונשים על הפסקה.',
  },
];

export function HowItTeachesView({ onBack }: HowItTeachesViewProps) {
  return (
    <div>
      <button type="button" className="btn btn-ghost" onClick={onBack} style={{ marginBottom: 12 }}>
        <ArrowRight size={17} />
        <span>חזרה</span>
      </button>

      <div className="card">
        <h2 className="card-title">איך האפליקציה מלמדת?</h2>
        <p className="muted" style={{ marginTop: 0 }}>
          שיטת הלמידה בנויה על 11 עקרונות מחקריים והתאמה מלאה לסילבוס שלך בלבד (ללא עובדות חיצוניות).
        </p>
        <div className="stack">
          {PRINCIPLES.map((p) => (
            <div key={p.title} className="card-muted">
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{p.title}</div>
              <div className="muted">{p.body}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
