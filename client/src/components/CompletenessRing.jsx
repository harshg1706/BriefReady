import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import './CompletenessRing.css';

export function CompletenessRing({ completeness }) {
  const [expanded, setExpanded] = useState(false);
  const percentage = Math.max(0, Math.min(100, completeness?.percentage ?? 0));
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percentage / 100) * circumference;

  return (
    <section className="card completeness-card" aria-label="Brief completeness guide">
      <div className="completeness-card__top">
        <div className="completeness-ring">
          <svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true">
            <circle
              cx="38"
              cy="38"
              r={radius}
              fill="none"
              stroke="var(--border-color)"
              strokeWidth="7"
            />
            <circle
              cx="38"
              cy="38"
              r={radius}
              fill="none"
              stroke="var(--gold-500)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 38 38)"
              style={{ transition: 'stroke-dashoffset 400ms ease' }}
            />
          </svg>
          <span className="completeness-ring__value">{percentage}%</span>
        </div>

        <div className="completeness-card__meta">
          <h3>Brief Completeness</h3>
          <p className="completeness-card__disclaimer">Guide only, not a final verdict</p>
        </div>
      </div>

      <button
        type="button"
        className="completeness-card__toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
      >
        <span>How this score is derived</span>
        {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
      </button>

      {expanded && (
        <div className="completeness-card__details">
          <p>{completeness?.explanation}</p>
          {Array.isArray(completeness?.categories) && completeness.categories.length > 0 && (
            <div className="completeness-cats">
              {completeness.categories.map((cat) => (
                <div key={cat.name} className="completeness-cat-item">
                  <span>{cat.name}</span>
                  <StatusBadge status={cat.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
