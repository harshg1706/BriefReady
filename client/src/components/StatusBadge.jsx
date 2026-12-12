import { CheckCircle2, HelpCircle, AlertCircle, Clock } from 'lucide-react';

const STATUS_MAP = {
  confirmed: {
    label: 'Confirmed',
    Icon: CheckCircle2,
    className: 'status-badge status-badge--confirmed',
  },
  unclear: {
    label: 'Unclear',
    Icon: HelpCircle,
    className: 'status-badge status-badge--unclear',
  },
  missing: {
    label: 'Missing',
    Icon: AlertCircle,
    className: 'status-badge status-badge--missing',
  },
  pending: {
    label: 'Pending',
    Icon: Clock,
    className: 'status-badge status-badge--pending',
  },
};

export function StatusBadge({ status, customLabel }) {
  const config = STATUS_MAP[status] || STATUS_MAP.pending;
  const { Icon, label, className } = config;
  return (
    <span className={className}>
      <Icon size={14} aria-hidden="true" />
      <span>{customLabel || label}</span>
    </span>
  );
}
