import { Fragment } from 'react';

const BIDI_TOKEN_RE = new RegExp(
  [
    // 1. Standalone arrows between words/lines (preserve as plain RTL-context text)
    '((?:^|\\s)->(?:\\s|$))',
    // 2. Latin term/code/acronym (with optional ->, +, -, /, comparison + value + optional unit/sci-notation)
    '(?:[A-Za-z](?:[A-Za-z0-9α-ωΑ-Ω°%*/+._–]|-(?!>))*(?:->[A-Za-z0-9]+|[+-](?=[\\s),.;:!?]|$)|\\s+[A-Za-z0-9α-ωΑ-Ω°%*/+._–-]+[+-]?)*(?:\\s*(?:[<>≤≥]=?)\\s*~?\\d[\\d.,–-]*(?:\\s*[x×]\\s*10\\^?\\d+)?(?:\\s*(?:%|°[CF]?|(?:[A-Za-zμµ][A-Za-z0-9μµ^]*)?(?:\\/[A-Za-z0-9μµ^]+)+|[A-Za-zμµ][A-Za-z0-9μµ^]*))?)?)',
    // 3. Parenthesized pure-non-Hebrew group with Latin/digits/operators/charges
    '(\\([^()\\u0590-\\u05FF]*(?:[<>≤≥]|\\d|[A-Za-z])[^()\\u0590-\\u05FF]*\\))',
    // 4. Inequality + numeric value (+ optional sci-notation x10^9, % / °C / Latin unit / slash-unit)
    '((?:[<>≤≥]=?)\\s*~?\\d[\\d.,–-]*(?:\\s*[x×]\\s*10\\^?\\d+)?(?:\\s*(?:%|°[CF]?|(?:[A-Za-zμµ][A-Za-z0-9μµ^]*)?(?:\\/[A-Za-z0-9μµ^]+)+|[A-Za-zμµ][A-Za-z0-9μµ^]*))?)',
    // 5. Remaining lone inequality operator (not part of standalone ->)
    '((?<=[\\u0590-\\u05FF]-)[<>≤≥]|(?<!-)[<>≤≥])',
  ].join('|'),
  'g'
);

type Segment = { dir: 'rtl' | 'ltr'; value: string };

function trimTrailingPunct(tok: string, keepPunct: boolean): [string, string] {
  if (keepPunct) return [tok, ''];
  let end = tok.length;
  while (end > 0 && '.,;:!?'.includes(tok[end - 1])) {
    end -= 1;
  }
  return [tok.slice(0, end), tok.slice(end)];
}

export function splitBidiSegments(text: string): Segment[] {
  const raw: Segment[] = [];
  let last = 0;

  for (const m of text.matchAll(BIDI_TOKEN_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) {
      raw.push({ dir: 'rtl', value: text.slice(last, idx) });
    }
    if (m[1]) {
      raw.push({ dir: 'rtl', value: m[0] });
    } else {
      const [core, trail] = trimTrailingPunct(m[0], Boolean(m[2]));
      if (core) raw.push({ dir: 'ltr', value: core });
      if (trail) raw.push({ dir: 'rtl', value: trail });
    }
    last = idx + m[0].length;
  }

  if (last < text.length) {
    raw.push({ dir: 'rtl', value: text.slice(last) });
  }

  // Merge adjacent LTR spans separated solely by inline spaces (e.g. "T double-negative (CD3+ ...)")
  const merged: Segment[] = [];
  for (let i = 0; i < raw.length; i++) {
    const cur = raw[i];
    if (
      cur.dir === 'rtl' &&
      /^[ \t]+$/.test(cur.value) &&
      merged.length > 0 &&
      merged[merged.length - 1].dir === 'ltr' &&
      i + 1 < raw.length &&
      raw[i + 1].dir === 'ltr'
    ) {
      merged[merged.length - 1].value += cur.value + raw[i + 1].value;
      i += 1;
      continue;
    }
    merged.push({ ...cur });
  }

  return merged;
}

/** Render mixed Hebrew/English/clinical-threshold strings with proper LTR isolation for symbols (<, >, ≤, ≥, +/-). */
export function BidiText({ text }: { text: string }) {
  if (!text) return null;
  const parts = splitBidiSegments(text);
  return (
    <>
      {parts.map((part, idx) =>
        part.dir === 'ltr' ? (
          <bdi key={idx} dir="ltr" className="bidi-ltr">
            {part.value}
          </bdi>
        ) : (
          <Fragment key={idx}>{part.value}</Fragment>
        )
      )}
    </>
  );
}

/** Shared singular/plural formatter for Hebrew counts (e.g., "שאלה 1" vs "5 שאלות"). */
export function formatCountHe(count: number, singular: string, plural: string): string {
  return count === 1 ? `${singular} 1` : `${count} ${plural}`;
}
