import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  FileEdit,
  Gauge,
  HelpCircle,
  History,
  Layers,
  Menu,
  MessageSquareMore,
  Moon,
  Search,
  ShieldAlert,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { StatusBadge } from '../components/StatusBadge';
import { useTheme } from '../context/ThemeContext';
import './LandingPage.css';

const NAV_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#features', label: 'Features' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#about', label: 'About' },
];

const PROBLEMS = [
  {
    title: 'Vague Wording Hides Real Scope',
    desc: 'Clients ask for a "modern, fast, user-friendly app" without defining what modern or fast means to their business.',
  },
  {
    title: 'Assumptions Become Expensive Rework',
    desc: 'When teams silently guess payment gateways, user roles, or timelines, disagreements surface weeks into development.',
  },
  {
    title: 'Scattered Notes Lose Accountability',
    desc: 'Important requirements get buried across chat threads and emails with no clear distinction between confirmed facts and open questions.',
  },
];

const SOLUTIONS = [
  {
    badgeStatus: 'confirmed',
    title: 'Evidence-Backed Facts',
    desc: 'Every confirmed item links back to the client’s verbatim wording—nothing is fabricated or silently assumed.',
  },
  {
    badgeStatus: 'unclear',
    title: 'Flagged Ambiguities & Gaps',
    desc: 'Subjective phrases, missing constraints, and scope-creep risks are surfaced immediately before work begins.',
  },
  {
    badgeStatus: 'pending',
    title: 'Human-Approved Decisions',
    desc: 'AI suggests clarification options and deliverables, while you and your client remain in full control of every confirmation.',
  },
];

const FEATURES = [
  {
    Icon: Search,
    title: 'Requirement Analyzer',
    desc: 'Parses raw emails, chat transcripts, or brief notes into structured project requirements while preserving original text.',
  },
  {
    Icon: Layers,
    title: 'Status Classification',
    desc: 'Separates every requirement into Confirmed, Unclear, Missing, and Pending statuses with clear icons and labels.',
  },
  {
    Icon: HelpCircle,
    title: 'Ambiguity Detector',
    desc: 'Highlights vague adjectives and open-ended phrases inline and pairs each one with a targeted follow-up question.',
  },
  {
    Icon: ShieldAlert,
    title: 'Scope-Creep Detector',
    desc: 'Spots broad requests like "admin dashboard" or "integrations" early and assigns severity warnings before quoting.',
  },
  {
    Icon: Gauge,
    title: 'Completeness Indicator',
    desc: 'Scores brief readiness across 7 core categories—goal, scope, features, timeline, budget, content, and acceptance.',
  },
  {
    Icon: MessageSquareMore,
    title: 'Clarification Q&A',
    desc: 'Generates concise client questions with quick-select chips. Unanswered items stay Pending until explicitly confirmed.',
  },
  {
    Icon: ClipboardCheck,
    title: 'Deliverables Checklist',
    desc: 'Keeps confirmed deliverables separate from AI-suggested extras that require explicit approval before entering scope.',
  },
  {
    Icon: FileEdit,
    title: 'Brief Editor & History',
    desc: 'Review and edit a 14-section project brief, export client-ready A4 PDFs or Markdown, and revisit saved brief history.',
  },
];

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Input',
    desc: 'Paste the raw client email, message, or call summary verbatim.',
    Icon: FileCheck2,
  },
  {
    number: '02',
    title: 'Analyze',
    desc: 'Review Confirmed, Unclear, Missing items, vague terms, and scope warnings.',
    Icon: Search,
  },
  {
    number: '03',
    title: 'Clarify',
    desc: 'Answer targeted questions with your client or mark unknowns as Pending.',
    Icon: MessageSquareMore,
  },
  {
    number: '04',
    title: 'Checklist',
    desc: 'Approve deliverables, add custom items, and reorder scope priorities.',
    Icon: ClipboardCheck,
  },
  {
    number: '05',
    title: 'Export',
    desc: 'Fine-tune the 14-section brief and export A4 PDF, print, or Markdown.',
    Icon: FileEdit,
  },
  {
    number: '06',
    title: 'History',
    desc: 'Search past briefs, resume pending clarifications, or duplicate templates.',
    Icon: History,
  },
];

const BENEFITS = [
  {
    title: 'Zero Unstated Assumptions',
    desc: 'Unknown deadlines, budgets, and integrations stay visibly Missing or Pending instead of being guessed.',
  },
  {
    title: 'Faster Client Alignment',
    desc: 'Turn messy discovery calls into clear quick-select clarification questions clients can answer in minutes.',
  },
  {
    title: 'Clear Scope Boundaries',
    desc: 'Separate confirmed deliverables from optional AI suggestions so both sides agree on what is included.',
  },
  {
    title: 'Instant Client-Ready Briefs',
    desc: 'Generate clean, structured 14-section project briefs and A4 PDFs without manual copy-paste formatting.',
  },
];

const SAMPLE_PROMPT =
  'Build a modern e-commerce website with user login, payments and an admin dashboard.';

export function LandingPage() {
  const { isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <div className="landing-page" id="home">
      <a href="#landing-main" className="skip-link">
        Skip to main content
      </a>

      {/* Sticky Top Navbar */}
      <header className="landing-nav-wrap">
        <div className="landing-container landing-nav">
          <a href="#home" className="landing-nav__brand" aria-label="BriefReady Home">
            <BrandLogo variant="surface" />
          </a>

          <nav className="landing-nav__links" aria-label="Landing navigation">
            {NAV_LINKS.map((item) => (
              <a key={item.href} href={item.href} className="landing-nav__link">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="landing-nav__actions">
            <button
              type="button"
              className="landing-theme-btn"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>

            <Link to="/app" className="btn btn-primary btn-sm landing-nav__cta">
              Get Started
            </Link>

            <button
              type="button"
              className="landing-nav__menu-btn"
              aria-expanded={mobileMenuOpen}
              aria-controls="landing-mobile-menu"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              {mobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            id="landing-mobile-menu"
            className="landing-mobile-menu"
            aria-label="Mobile landing navigation"
          >
            <div className="landing-container landing-mobile-menu__inner">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="landing-mobile-menu__link"
                  onClick={closeMenu}
                >
                  {item.label}
                </a>
              ))}
              <Link to="/app" className="btn btn-primary" onClick={closeMenu}>
                Get Started
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main id="landing-main" tabIndex={-1}>
        {/* Hero */}
        <section className="landing-hero">
          <div className="landing-container landing-hero__grid">
            <div className="landing-hero__copy">
              <div className="landing-eyebrow">
                <Sparkles size={15} aria-hidden="true" />
                <span>Plan Better. Build Smarter.</span>
              </div>
              <h1 className="landing-hero__title">
                Turn Vague Ideas Into Clear Project Plans.
              </h1>
              <p className="landing-hero__sub">
                Stop guessing what your clients want. Let AI turn informal requests into
                structured requirements, clear deliverables and actionable briefs.
              </p>
              <div className="landing-hero__actions">
                <Link to="/app/new" className="btn btn-primary landing-btn-lg">
                  <span>Start Creating Brief</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <a href="#features" className="btn btn-secondary landing-btn-lg">
                  Explore Features
                </a>
              </div>
              <p className="landing-hero__meta">
                No login required • Preserves original wording • Works offline or with AI keys
              </p>
            </div>

            {/* CSS / SVG Preview Graphic */}
            <div
              className="landing-preview"
              role="region"
              aria-label="Visual preview of a vague message transforming into Confirmed, Unclear, and Missing cards"
            >
              <div className="card landing-preview__raw">
                <div className="landing-preview__label-row">
                  <span className="landing-preview__tag">Raw Client Message</span>
                  <span className="landing-preview__chip">2 vague phrases</span>
                </div>
                <p className="landing-preview__quote">
                  “Need a <mark className="landing-mark">modern</mark> e-commerce site with{' '}
                  <strong>user login</strong>, <mark className="landing-mark">payments</mark> and an{' '}
                  <mark className="landing-mark">admin dashboard</mark>.”
                </p>
              </div>

              <div className="landing-preview__connector" aria-hidden="true">
                <svg width="240" height="36" viewBox="0 0 240 36" fill="none">
                  <path
                    d="M120 2V16M120 16H40V32M120 16V32M120 16H200V32"
                    stroke="var(--gold-500)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="4 3"
                  />
                  <circle cx="120" cy="4" r="3.5" fill="var(--gold-500)" />
                </svg>
              </div>

              <div className="landing-preview__cards">
                <div className="card landing-preview__card">
                  <StatusBadge status="confirmed" />
                  <h2 className="landing-preview__card-title">User Login &amp; Accounts</h2>
                  <p className="landing-preview__card-desc">
                    Explicitly requested in the client’s original wording.
                  </p>
                </div>

                <div className="card landing-preview__card">
                  <StatusBadge status="unclear" />
                  <h2 className="landing-preview__card-title">“Modern” UI &amp; Payments</h2>
                  <p className="landing-preview__card-desc">
                    Needs brand style references and gateway selection.
                  </p>
                </div>

                <div className="card landing-preview__card">
                  <StatusBadge status="missing" />
                  <h2 className="landing-preview__card-title">Timeline &amp; Budget</h2>
                  <p className="landing-preview__card-desc">
                    Not specified yet—flagged for client clarification.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 1. Problem */}
        <section className="landing-section landing-section--alt" id="problem">
          <div className="landing-container">
            <div className="landing-section__head">
              <span className="landing-section__eyebrow">The Problem</span>
              <h2 className="landing-section__title">
                Great Projects Stall Before Line One Is Written
              </h2>
              <p className="landing-section__sub">
                Informal client briefs mix clear goals with unstated expectations, setting teams
                up for scope disputes and rework.
              </p>
            </div>

            <div className="landing-grid-3">
              {PROBLEMS.map((item) => (
                <article key={item.title} className="card landing-info-card">
                  <div className="landing-info-card__icon landing-info-card__icon--alert">
                    <AlertTriangle size={20} aria-hidden="true" />
                  </div>
                  <h3 className="landing-info-card__title">{item.title}</h3>
                  <p className="landing-info-card__desc">{item.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Solution */}
        <section className="landing-section" id="solution">
          <div className="landing-container">
            <div className="landing-section__head">
              <span className="landing-section__eyebrow">The Solution</span>
              <h2 className="landing-section__title">
                Structured Clarity Without Losing Client Intent
              </h2>
              <p className="landing-section__sub">
                BriefReady translates unstructured messages into verifiable requirements while
                keeping human approval at the center.
              </p>
            </div>

            <div className="landing-grid-3">
              {SOLUTIONS.map((item) => (
                <article key={item.title} className="card landing-info-card">
                  <div className="landing-info-card__badge">
                    <StatusBadge status={item.badgeStatus} />
                  </div>
                  <h3 className="landing-info-card__title">{item.title}</h3>
                  <p className="landing-info-card__desc">{item.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. 8 Features */}
        <section className="landing-section landing-section--alt" id="features">
          <div className="landing-container">
            <div className="landing-section__head">
              <span className="landing-section__eyebrow">Platform Capabilities</span>
              <h2 className="landing-section__title">
                Everything Needed to De-Risk Project Discovery
              </h2>
              <p className="landing-section__sub">
                Eight focused tools designed to move every client conversation from ambiguous chat
                to an export-ready scope document.
              </p>
            </div>

            <div className="landing-features-grid">
              {FEATURES.map(({ Icon, title, desc }) => (
                <article key={title} className="card landing-feature-card">
                  <div className="landing-feature-card__icon">
                    <Icon size={20} aria-hidden="true" />
                  </div>
                  <h3 className="landing-feature-card__title">{title}</h3>
                  <p className="landing-feature-card__desc">{desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. How It Works (6 Steps) */}
        <section className="landing-section" id="how-it-works">
          <div className="landing-container">
            <div className="landing-section__head">
              <span className="landing-section__eyebrow">How It Works</span>
              <h2 className="landing-section__title">
                Six Clear Steps from Raw Message to Approved Brief
              </h2>
              <p className="landing-section__sub">
                Follow the guided workflow inside BriefReady—jump back to any step whenever new
                client answers arrive.
              </p>
            </div>

            <ol className="landing-steps-grid">
              {WORKFLOW_STEPS.map(({ number, title, desc, Icon }) => (
                <li key={title} className="card landing-step-card">
                  <div className="landing-step-card__top">
                    <span className="landing-step-card__num">{number}</span>
                    <div className="landing-step-card__icon">
                      <Icon size={18} aria-hidden="true" />
                    </div>
                  </div>
                  <h3 className="landing-step-card__title">{title}</h3>
                  <p className="landing-step-card__desc">{desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 5. Before / After Sample */}
        <section className="landing-section landing-section--alt" id="sample">
          <div className="landing-container">
            <div className="landing-section__head">
              <span className="landing-section__eyebrow">Before &amp; After</span>
              <h2 className="landing-section__title">
                See How a One-Line Request Becomes an Actionable Plan
              </h2>
              <p className="landing-section__sub">
                Try this exact prompt inside the app to inspect every requirement, warning, and
                clarification card live.
              </p>
            </div>

            <div className="landing-ba-grid">
              <div className="card landing-ba-card landing-ba-card--before">
                <div className="landing-ba-card__head">
                  <span className="landing-ba-pill landing-ba-pill--before">Before • Raw Request</span>
                  <span className="landing-ba-card__meta">1 sentence • 13 words</span>
                </div>
                <blockquote className="landing-ba-quote">
                  “{SAMPLE_PROMPT}”
                </blockquote>
                <div className="landing-ba-flags">
                  <span className="landing-ba-flag">Vague: “modern”</span>
                  <span className="landing-ba-flag">Broad: “payments”</span>
                  <span className="landing-ba-flag">Unbounded: “admin dashboard”</span>
                  <span className="landing-ba-flag">Missing: timeline &amp; budget</span>
                </div>
              </div>

              <div className="card landing-ba-card landing-ba-card--after">
                <div className="landing-ba-card__head">
                  <span className="landing-ba-pill landing-ba-pill--after">
                    After • BriefReady Output
                  </span>
                  <span className="landing-ba-card__meta">28% initial guide</span>
                </div>

                <div className="landing-ba-rows">
                  <div className="landing-ba-row">
                    <StatusBadge status="confirmed" />
                    <div>
                      <strong>User login &amp; e-commerce storefront</strong>
                      <p>Grounded directly in “user login” and “e-commerce website”.</p>
                    </div>
                  </div>

                  <div className="landing-ba-row">
                    <StatusBadge status="unclear" />
                    <div>
                      <strong>Visual style, payment providers &amp; admin permissions</strong>
                      <p>Flagged with targeted quick-select clarification questions.</p>
                    </div>
                  </div>

                  <div className="landing-ba-row">
                    <StatusBadge status="missing" />
                    <div>
                      <strong>Target launch date, budget range &amp; SKU count</strong>
                      <p>Marked Missing so delivery estimates are never guessed.</p>
                    </div>
                  </div>

                  <div className="landing-ba-row">
                    <StatusBadge status="pending" />
                    <div>
                      <strong>Clarification Q&amp;A awaiting client response</strong>
                      <p>Items remain Pending until your client selects or enters answers.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Benefits */}
        <section className="landing-section" id="benefits">
          <div className="landing-container">
            <div className="landing-section__head">
              <span className="landing-section__eyebrow">Why BriefReady</span>
              <h2 className="landing-section__title">
                Built for Agencies, Freelancers &amp; Product Teams
              </h2>
            </div>

            <div className="landing-benefits-grid">
              {BENEFITS.map((benefit) => (
                <article key={benefit.title} className="card landing-benefit-card">
                  <CheckCircle2
                    size={20}
                    className="landing-benefit-card__icon"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="landing-benefit-card__title">{benefit.title}</h3>
                    <p className="landing-benefit-card__desc">{benefit.desc}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 7. About */}
        <section className="landing-section landing-section--alt" id="about">
          <div className="landing-container">
            <div className="card landing-about-card">
              <div className="landing-about-card__content">
                <span className="landing-section__eyebrow">About the Team</span>
                <h2 className="landing-about-card__title">
                  Team Elites, Maharaja Agrasen Institute of Technology
                </h2>
                <p className="landing-about-card__desc">
                  BriefReady was crafted by <strong>Team Elites, Maharaja Agrasen Institute of Technology</strong> to
                  solve one of software engineering’s most common bottlenecks: turning informal,
                  ambiguous client ideas into clear, verifiable project specifications without
                  replacing human judgment.
                </p>
                <div className="landing-about-card__badges">
                  <span className="landing-about-pill">
                    <CheckCircle2 size={14} aria-hidden="true" /> Human-in-the-loop AI
                  </span>
                  <span className="landing-about-pill">
                    <Clock size={14} aria-hidden="true" /> No account barrier
                  </span>
                </div>
              </div>

              <div className="landing-about-card__graphic" aria-hidden="true">
                <svg width="168" height="168" viewBox="0 0 168 168" fill="none">
                  <rect
                    x="12"
                    y="12"
                    width="144"
                    height="144"
                    rx="28"
                    fill="var(--navy-900)"
                    stroke="var(--gold-500)"
                    strokeWidth="2"
                  />
                  <rect
                    x="32"
                    y="38"
                    width="104"
                    height="22"
                    rx="6"
                    fill="var(--navy-700)"
                    stroke="rgba(227,193,112,0.45)"
                  />
                  <circle cx="45" cy="49" r="5" fill="#6EE7B7" />
                  <rect x="57" y="46" width="62" height="6" rx="3" fill="#D6E0F0" />

                  <rect
                    x="32"
                    y="72"
                    width="104"
                    height="22"
                    rx="6"
                    fill="var(--navy-700)"
                    stroke="rgba(227,193,112,0.45)"
                  />
                  <circle cx="45" cy="83" r="5" fill="#FCD34D" />
                  <rect x="57" y="80" width="52" height="6" rx="3" fill="#D6E0F0" />

                  <rect
                    x="32"
                    y="106"
                    width="104"
                    height="22"
                    rx="6"
                    fill="var(--navy-700)"
                    stroke="rgba(227,193,112,0.45)"
                  />
                  <circle cx="45" cy="117" r="5" fill="#FCA5A5" />
                  <rect x="57" y="114" width="44" height="6" rx="3" fill="#E3C170" />
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Final CTA */}
        <section className="landing-cta-band">
          <div className="landing-container landing-cta-band__inner">
            <h2 className="landing-cta-band__title">
              Ready to Replace Guesswork With Clarity?
            </h2>
            <p className="landing-cta-band__sub">
              Paste your next client message and generate a structured, human-reviewed brief in
              seconds.
            </p>
            <div className="landing-cta-band__actions">
              <Link to="/app/new" className="btn btn-primary landing-btn-lg">
                <span>Create Your First Brief</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link to="/app" className="btn landing-btn-outline-light landing-btn-lg">
                Open Workspace
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* 9. Footer */}
      <footer className="landing-footer">
        <div className="landing-container landing-footer__grid">
          <div className="landing-footer__brand">
            <BrandLogo variant="navy" />
            <p className="landing-footer__tagline">
              Plan Better. Build Smarter. Built by Team Elites, Maharaja Agrasen Institute of
              Technology.
            </p>
          </div>

          <div className="landing-footer__col">
            <h3 className="landing-footer__heading">Explore</h3>
            <a href="#home">Home</a>
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#about">About</a>
          </div>

          <div className="landing-footer__col">
            <h3 className="landing-footer__heading">Workspace</h3>
            <Link to="/app">Dashboard</Link>
            <Link to="/app/new">Create New Brief</Link>
            <Link to="/app/briefs">My Briefs</Link>
            <Link to="/app/history">History</Link>
          </div>
        </div>

        <div className="landing-container landing-footer__bottom">
          <span>BriefReady • Team Elites, Maharaja Agrasen Institute of Technology</span>
          <span>No login required • Local &amp; Cloud Sync Ready</span>
        </div>
      </footer>
    </div>
  );
}
