import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import './StickyStepper.css';

export const WORKFLOW_STEPS = [
  { key: 'input', number: 1, label: 'Input' },
  { key: 'analyze', number: 2, label: 'Analyze' },
  { key: 'clarify', number: 3, label: 'Clarify' },
  { key: 'checklist', number: 4, label: 'Checklist' },
  { key: 'export', number: 5, label: 'Export' },
  { key: 'history', number: 6, label: 'History' },
];

export function StickyStepper({
  currentStep = 'input',
  completedSteps = [],
  briefId = null,
  clickableFuture = false,
}) {
  const navigate = useNavigate();
  const currentIndex = WORKFLOW_STEPS.findIndex((s) => s.key === currentStep);

  const handleStepClick = (stepKey, idx) => {
    if (stepKey === 'history') {
      navigate('/app/history');
      return;
    }
    if (stepKey === 'input') {
      navigate(briefId ? `/app/new?briefId=${briefId}` : '/app/new');
      return;
    }
    if (!briefId) {
      if (clickableFuture && idx === 0) navigate('/app/new');
      return;
    }
    navigate(`/app/brief/${briefId}/${stepKey}`);
  };

  return (
    <nav className="stepper-card" aria-label="Brief workflow steps">
      <ol className="stepper-list">
        {WORKFLOW_STEPS.map((step, idx) => {
          const isActive = step.key === currentStep;
          const isDone =
            completedSteps.includes(step.key) || (currentIndex > idx && step.key !== 'history');

          const canNavigate =
            isActive ||
            isDone ||
            step.key === 'history' ||
            step.key === 'input' ||
            (Boolean(briefId) && idx <= currentIndex + 1);

          return (
            <li
              key={step.key}
              className={`stepper-item ${isActive ? 'stepper-item--active' : ''} ${
                isDone && !isActive ? 'stepper-item--done' : ''
              }`}
            >
              <button
                type="button"
                className="stepper-btn"
                disabled={!canNavigate}
                aria-current={isActive ? 'step' : undefined}
                onClick={() => handleStepClick(step.key, idx)}
                title={
                  canNavigate
                    ? `Go to ${step.label}`
                    : `Complete previous steps to unlock ${step.label}`
                }
              >
                <span className="stepper-circle">
                  {isDone && !isActive ? <Check size={15} strokeWidth={2.75} /> : step.number}
                </span>
                <span className="stepper-label">{step.label}</span>
              </button>
              {idx < WORKFLOW_STEPS.length - 1 && (
                <div
                  className={`stepper-connector ${isDone ? 'stepper-connector--done' : ''}`}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
