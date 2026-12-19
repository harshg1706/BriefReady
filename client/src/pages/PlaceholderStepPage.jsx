import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';
import { StickyStepper } from '../components/StickyStepper';
import { OriginalRequestPanel } from '../components/OriginalRequestPanel';
import { useBriefs } from '../context/BriefContext';

const STEP_COPY = {
  clarify: {
    title: 'Clarification Q&A',
    phase: 'Phase 2',
    desc: 'Interactive client clarification cards (option chips, custom answers, Mark as Pending, and live AI re-analysis) will be wired in Phase 2.',
  },
  checklist: {
    title: 'Deliverables Checklist',
    phase: 'Phase 3',
    desc: 'Approved deliverables, AI suggestion approval/dismissal, drag/reorder, and notes will be implemented in Phase 3.',
  },
  export: {
    title: 'Brief Editor & PDF Export',
    phase: 'Phase 3',
    desc: 'The 14-section brief editor, Copy/Print, and client-ready A4 jsPDF export will be implemented in Phase 3.',
  },
};

export function PlaceholderStepPage({ step }) {
  const { id } = useParams();
  const { getBriefById } = useBriefs();
  const brief = getBriefById(id);
  const info = STEP_COPY[step] || STEP_COPY.clarify;

  return (
    <div className="animate-in">
      <StickyStepper
        currentStep={step}
        briefId={brief?.id || id}
        completedSteps={brief?.completedSteps || ['input', 'analyze']}
      />

      {brief?.rawText && <OriginalRequestPanel rawText={brief.rawText} />}

      <div className="card" style={{ padding: '36px 24px', textAlign: 'center', maxWidth: 680, margin: '0 auto' }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            margin: '0 auto 14px',
            backgroundColor: 'var(--gold-50)',
            color: 'var(--gold-700)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Layers size={22} aria-hidden="true" />
        </div>
        <span className="analyze-head__eyebrow">{info.phase}</span>
        <h1 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: 8 }}>{info.title}</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>{info.desc}</p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Link to={`/app/brief/${id}/analyze`} className="btn btn-primary">
            <ArrowLeft size={16} /> Back to Analyze
          </Link>
          <Link to="/app" className="btn btn-secondary">
            Return to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
