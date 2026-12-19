export function BrandLogo({ size = 30, showText = true, variant = 'navy' }) {
  const isSurface = variant === 'surface';
  const strokeColor = isSurface ? 'var(--gold-700)' : '#E3C170';
  const accentColor = isSurface ? 'var(--gold-500)' : '#C9A24A';
  const badgeBg = isSurface ? 'var(--gold-50)' : 'rgba(201, 162, 74, 0.14)';
  const textColor = isSurface ? 'var(--navy-900)' : '#E3C170';

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="32"
          height="32"
          rx="9"
          fill={badgeBg}
          stroke={strokeColor}
          strokeWidth="2"
        />
        <path
          d="M11 11.5H19.5C22.2614 11.5 24.5 13.7386 24.5 16.5C24.5 19.2614 22.2614 21.5 19.5 21.5H15L11 25V11.5Z"
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15.5 16.5H19.5"
          stroke={accentColor}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      {showText && (
        <span
          style={{
            fontFamily: 'var(--font-heading)',
            fontWeight: 700,
            fontSize: '1.2rem',
            letterSpacing: '-0.02em',
            color: isSurface ? 'var(--text-primary)' : textColor,
          }}
        >
          BriefReady
        </span>
      )}
    </div>
  );
}
