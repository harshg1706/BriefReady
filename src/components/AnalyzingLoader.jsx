import { Loader2 } from 'lucide-react';
import './AnalyzingLoader.css';

export function AnalyzingLoader() {
  return (
    <div className="card analyzing-card animate-in" role="status" aria-live="polite">
      <div className="analyzing-card__spinner-wrap">
        <Loader2 size={28} className="analyzing-card__spin" aria-hidden="true" />
      </div>
      <h2 className="analyzing-card__title">Understanding your project requirements…</h2>
      <p className="analyzing-card__sub">
        Separating confirmed facts from vague wording, missing details, and scope risks.
      </p>

      <div className="analyzing-skeletons" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <div key={n} className="analyzing-skeleton-box">
            <div className="skeleton" style={{ height: '16px', width: '48%' }} />
            <div className="skeleton" style={{ height: '14px', width: '92%' }} />
            <div className="skeleton" style={{ height: '14px', width: '75%' }} />
          </div>
        ))}
      </div>
    </div>
  );
}
