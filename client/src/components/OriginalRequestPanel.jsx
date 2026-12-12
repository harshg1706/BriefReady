import { useState } from 'react';
import { ChevronDown, ChevronUp, FileText } from 'lucide-react';
import './OriginalRequestPanel.css';

export function OriginalRequestPanel({ rawText, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="orig-panel" aria-label="Original client request">
      <button
        type="button"
        className="orig-panel__toggle"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="orig-panel__title">
          <FileText size={16} aria-hidden="true" />
          <span>Original request</span>
          <span className="orig-panel__tag">Preserved verbatim</span>
        </span>
        {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>

      {open && (
        <div className="orig-panel__body">
          <blockquote className="orig-panel__quote">{rawText}</blockquote>
        </div>
      )}
    </section>
  );
}
