import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  CheckCircle2,
  Clock,
  Star,
  Plus,
  ArrowRight,
  Lightbulb,
  Sparkles,
  Pencil,
  Trash2,
} from 'lucide-react';
import { StickyStepper } from '../components/StickyStepper';
import { StatusBadge } from '../components/StatusBadge';
import { BriefLoadingSkeleton } from '../components/BriefLoadingSkeleton';
import { useBriefs } from '../context/BriefContext';
import './DashboardPage.css';

function formatShortDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

function formatRelativeTime(iso) {
  if (!iso) return '';
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { briefs, activity, stats, settings, isLoadingBriefs, computeBriefStatus } = useBriefs();

  const recentBriefs = briefs.slice(0, 4);
  const recentActivity = activity.slice(0, 4);
  const greetingName = settings.displayName?.trim();

  return (
    <div className="animate-in">
      <div className="dash-header">
        <div>
          <h1 className="dash-header__title">
            <span aria-hidden="true">👋 </span>
            {greetingName ? `Welcome back, ${greetingName}!` : 'Welcome back!'}
          </h1>
          <p className="dash-header__sub">
            Let&apos;s turn your ideas into clear project plans.
          </p>
        </div>

        <Link to="/app/new" className="btn btn-primary">
          <Plus size={18} aria-hidden="true" />
          <span>Create New Brief</span>
        </Link>
      </div>

      <StickyStepper currentStep="input" clickableFuture />

      <section className="dash-stats-grid" aria-label="Brief summary metrics">
        <div className="card stat-card">
          <div className="stat-card__icon stat-card__icon--navy">
            <FileText size={20} aria-hidden="true" />
          </div>
          <div>
            <div className="stat-card__label">Total Briefs</div>
            <div className="stat-card__value">{stats.totalBriefs}</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-card__icon stat-card__icon--green">
            <CheckCircle2 size={20} aria-hidden="true" />
          </div>
          <div>
            <div className="stat-card__label">Completed</div>
            <div className="stat-card__value">{stats.completedBriefs}</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-card__icon stat-card__icon--amber">
            <Clock size={20} aria-hidden="true" />
          </div>
          <div>
            <div className="stat-card__label">Pending Clarifications</div>
            <div className="stat-card__value">{stats.pendingClarifications}</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-card__icon stat-card__icon--gold">
            <Star size={20} aria-hidden="true" />
          </div>
          <div>
            <div className="stat-card__label">Avg Completeness</div>
            <div className="stat-card__value">{stats.avgCompleteness}%</div>
          </div>
        </div>
      </section>

      <section className="dash-panels">
        <div className="card dash-panel">
          <div className="dash-panel__head">
            <h2 className="dash-panel__title">Recent Briefs</h2>
            <Link to="/app/briefs" className="dash-panel__link">
              <span>View all</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          {isLoadingBriefs && recentBriefs.length === 0 ? (
            <BriefLoadingSkeleton lines={3} />
          ) : recentBriefs.length === 0 ? (
            <div className="dash-empty">
              <Sparkles size={24} color="var(--gold-700)" aria-hidden="true" />
              <div className="dash-empty__title">No project briefs yet</div>
              <p className="dash-empty__text">
                Paste a vague client message or try the sample e-commerce request to create your first structured brief.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/app/new?sample=1')}
              >
                Try sample e-commerce request
              </button>
            </div>
          ) : (
            <div className="dash-list">
              {recentBriefs.map((brief) => {
                const statusInfo = computeBriefStatus(brief);
                return (
                  <Link
                    key={brief.id}
                    to={`/app/brief/${brief.id}/analyze`}
                    className="dash-row"
                  >
                    <div className="dash-row__left">
                      <div className="dash-row__badge">
                        <FileText size={16} aria-hidden="true" />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div className="dash-row__title">{brief.title}</div>
                        <div className="dash-row__meta">
                          {formatShortDate(brief.updatedAt || brief.createdAt)} •{' '}
                          {brief.analysis?.completeness?.percentage ?? 0}% guide
                        </div>
                      </div>
                    </div>
                    <StatusBadge
                      status={statusInfo.isCompleted ? 'confirmed' : 'pending'}
                      customLabel={statusInfo.label}
                    />
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="card dash-panel">
          <div className="dash-panel__head">
            <h2 className="dash-panel__title">Recent Activity</h2>
            <Link to="/app/history" className="dash-panel__link">
              <span>View all</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          {recentActivity.length === 0 ? (
            <div className="dash-empty">
              <Clock size={24} color="var(--text-muted)" aria-hidden="true" />
              <div className="dash-empty__title">Activity log is empty</div>
              <p className="dash-empty__text">
                Every brief you create, edit, or update will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="dash-list">
              {recentActivity.map((item) => {
                const Icon =
                  item.type === 'deleted'
                    ? Trash2
                    : item.type === 'updated'
                    ? Pencil
                    : Plus;
                return (
                  <div key={item.id} className="dash-row">
                    <div className="dash-row__left">
                      <div className="dash-row__badge">
                        <Icon size={15} aria-hidden="true" />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div className="dash-row__title">{item.title}</div>
                        <div className="dash-row__meta">
                          {formatRelativeTime(item.timestamp)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <aside className="philosophy-banner" aria-label="BriefReady philosophy">
        <div className="philosophy-banner__icon">
          <Lightbulb size={20} aria-hidden="true" />
        </div>
        <div>
          <div className="philosophy-banner__title">Clarity before code.</div>
          <p className="philosophy-banner__sub">
            Let BriefReady help you ask the right questions and build with confidence.
          </p>
        </div>
      </aside>
    </div>
  );
}
