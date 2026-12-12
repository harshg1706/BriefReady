export function BriefLoadingSkeleton({ lines = 3 }) {
  return (
    <div
      className="card"
      style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}
      role="status"
      aria-live="polite"
      aria-label="Loading brief data"
    >
      <div className="skeleton" style={{ height: '24px', width: '42%' }} />
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className="skeleton"
          style={{ height: '16px', width: `${92 - idx * 11}%` }}
        />
      ))}
    </div>
  );
}
