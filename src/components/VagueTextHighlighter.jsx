import { useMemo, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { findVagueMatches } from '../utils/vagueTerms';
import './VagueTextHighlighter.css';

export function VagueTextHighlighter({
  rawText,
  vagueTerms = [],
  vagueTermDetails = {},
  unclearItems = [],
  clarificationQuestions = [],
}) {
  const mergedDetails = useMemo(() => {
    const map = { ...(vagueTermDetails || {}) };
    for (const term of vagueTerms || []) {
      if (!term || typeof term !== 'string') continue;
      const key = term.toLowerCase();
      if (!map[key]) {
        const matchingUnclear = (unclearItems || []).find(
          (u) =>
            u.sourceQuote?.toLowerCase().includes(key) ||
            u.title?.toLowerCase().includes(key)
        );
        const matchingQuestion = matchingUnclear
          ? (clarificationQuestions || []).find(
              (q) => q.relatedRequirementId === matchingUnclear.id
            )
          : null;

        map[key] = {
          reason:
            matchingUnclear?.reason ||
            `"${term}" is ambiguous and needs concrete criteria before implementation.`,
          question:
            matchingQuestion?.text ||
            matchingUnclear?.description ||
            `What specific expectation or scope does "${term}" represent?`,
        };
      }
    }
    return map;
  }, [vagueTerms, vagueTermDetails, unclearItems, clarificationQuestions]);

  const matches = useMemo(
    () => findVagueMatches(rawText, mergedDetails),
    [rawText, mergedDetails]
  );

  const [selectedIdx, setSelectedIdx] = useState(0);

  const segments = useMemo(() => {
    if (!rawText) return [];
    if (matches.length === 0) return [{ type: 'text', content: rawText }];

    const out = [];
    let cursor = 0;
    matches.forEach((m, idx) => {
      if (m.start > cursor) {
        out.push({ type: 'text', content: rawText.slice(cursor, m.start) });
      }
      out.push({ type: 'vague', content: rawText.slice(m.start, m.end), match: m, idx });
      cursor = m.end;
    });
    if (cursor < rawText.length) {
      out.push({ type: 'text', content: rawText.slice(cursor) });
    }
    return out;
  }, [rawText, matches]);

  const activeMatch = matches[selectedIdx] || matches[0] || null;

  return (
    <section className="card vague-box" aria-label="Original request with highlighted vague terms">
      <div className="vague-box__header">
        <h3 className="vague-box__title">Original Client Message</h3>
        <span className="vague-box__hint">
          {matches.length > 0
            ? 'Click a highlighted term to inspect the follow-up question'
            : 'No vague terms flagged'}
        </span>
      </div>

      <div className="vague-box__text">
        {segments.map((seg, i) =>
          seg.type === 'text' ? (
            <span key={i}>{seg.content}</span>
          ) : (
            <button
              key={i}
              type="button"
              aria-pressed={selectedIdx === seg.idx}
              className={`vague-term-chip ${
                selectedIdx === seg.idx ? 'vague-term-chip--active' : ''
              }`}
              onClick={() => setSelectedIdx(seg.idx)}
              onMouseEnter={() => setSelectedIdx(seg.idx)}
              title={seg.match.question}
            >
              {seg.content}
            </button>
          )
        )}
      </div>

      {matches.length > 0 && (
        <div className="vague-legend" aria-label="Flagged vague terms">
          {matches.map((m, idx) => (
            <button
              key={`${m.term}-${idx}`}
              type="button"
              className={`vague-legend__pill ${
                selectedIdx === idx ? 'vague-legend__pill--active' : ''
              }`}
              onClick={() => setSelectedIdx(idx)}
            >
              “{m.matchedText}”
            </button>
          ))}
        </div>
      )}

      {activeMatch && (
        <div className="vague-popover" role="region" aria-live="polite">
          <div className="vague-popover__label">
            <HelpCircle size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
            Vague term: “{activeMatch.matchedText}”
          </div>
          <p className="vague-popover__reason">{activeMatch.reason}</p>
          <div className="vague-popover__question">
            <strong>Suggested follow-up:</strong> {activeMatch.question}
          </div>
        </div>
      )}
    </section>
  );
}
