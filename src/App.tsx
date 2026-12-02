import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { PortfolioView } from './components/PortfolioView';
import { DEFAULT_PORTFOLIO, sanitizePortfolio, type PortfolioData } from './data/defaultPortfolio';

const HiddenEditorModal = lazy(() =>
  import('./components/HiddenEditorModal').then((m) => ({ default: m.HiddenEditorModal }))
);

const TRIGGER_KEYWORD = 'workbench';

export default function App() {
  const [portfolio, setPortfolio] = useState<PortfolioData>(DEFAULT_PORTFOLIO);
  const [editorOpen, setEditorOpen] = useState(false);

  const keyBufferRef = useRef('');

  useEffect(() => {
    let active = true;
    fetch('/api/portfolio')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (active && payload) {
          setPortfolio(sanitizePortfolio(payload));
        }
      })
      .catch(() => {
        // Keep DEFAULT_PORTFOLIO immediately available
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length !== 1) return;

      const ch = e.key.toLowerCase();
      if (!/[a-z]/.test(ch)) {
        keyBufferRef.current = '';
        return;
      }

      const next = (keyBufferRef.current + ch).slice(-TRIGGER_KEYWORD.length);
      keyBufferRef.current = next;
      if (next === TRIGGER_KEYWORD) {
        keyBufferRef.current = '';
        setEditorOpen(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavClick = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const ui = portfolio.uiText;

  return (
    <div className="min-h-screen bg-[#F8F7F4] blueprint-grid text-[#0D1B2A] flex flex-col">
      {/* 3-Zone Top Bar + Stacked Russian Tricolor Orbital Stripe */}
      <header className="sticky top-0 z-40 bg-[#F8F7F4]/95 backdrop-blur-sm border-b-[1.5px] border-[#0039A6]">
        <div className="w-full" aria-hidden="true">
          <div className="h-[3px] bg-white border-b border-[#CBD5E1]/60" />
          <div className="h-[3px] bg-[#0039A6]" />
          <div className="h-[3px] bg-[#D52B1E]" />
        </div>
        <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="dossier-heading text-base sm:text-lg text-[#0039A6] whitespace-nowrap shrink-0"
          >
            {portfolio.profile.name}
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 font-mono text-xs uppercase tracking-wider font-medium text-[#1E293B]">
            <button
              type="button"
              onClick={() => handleNavClick('projects')}
              className="hover:text-[#0039A6] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ui.navProjects}
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('experience')}
              className="hover:text-[#0039A6] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ui.navExperience}
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('skills')}
              className="hover:text-[#0039A6] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ui.navSkills}
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('education')}
              className="hover:text-[#0039A6] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ui.navEducation}
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('activities')}
              className="hover:text-[#0039A6] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ui.navActivities}
            </button>
          </nav>

          {/* Zone 3: SIGNAL ACTIVE + Contact CTA */}
          <div className="flex items-center gap-4 shrink-0">
            <span
              className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-[#D52B1E] whitespace-nowrap shrink-0"
              aria-label="Signal Active"
            >
              <span className="signal-led inline-block w-2 h-2 rounded-full bg-[#D52B1E]" aria-hidden="true" />
              <span>SIGNAL ACTIVE</span>
            </span>
            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className="px-4 py-2 rounded-[2px] border-[1.5px] border-[#0039A6] bg-[#D52B1E] text-white font-mono text-xs font-semibold uppercase tracking-wider hover:bg-[#B82217] hover:shadow-[3px_3px_0px_#0039A6] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contact
            </button>
          </div>
        </div>
      </header>

      <div id="top" className="flex-1">
        <PortfolioView data={portfolio} />
      </div>

      {/* Silent Easter Egg Editor (only renders when triggered via typed keyword) */}
      {editorOpen && (
        <Suspense fallback={null}>
          <HiddenEditorModal
            isOpen={editorOpen}
            data={portfolio}
            onClose={() => setEditorOpen(false)}
            onSaveData={(updated) => setPortfolio(updated)}
          />
        </Suspense>
      )}
    </div>
  );
}
