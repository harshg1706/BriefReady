import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            backgroundColor: 'var(--bg-app)',
            color: 'var(--text-primary)',
          }}
        >
          <div
            className="card"
            role="alert"
            style={{
              maxWidth: 480,
              width: '100%',
              padding: '32px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                margin: '0 auto 14px',
                backgroundColor: 'var(--status-missing-bg)',
                color: 'var(--status-missing-text)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AlertTriangle size={22} aria-hidden="true" />
            </div>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: 8 }}>
              Something went wrong
            </h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
              An unexpected UI error occurred. Your saved briefs and drafts remain safe in storage.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => window.location.assign('/app')}
              >
                <RotateCcw size={16} /> Return to Dashboard
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
