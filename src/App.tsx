import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { PortfolioView } from './components/PortfolioView';
import { DEFAULT_PORTFOLIO, sanitizePortfolio, type PortfolioData } from './data/defaultPortfolio';

const JourneyGame = lazy(() =>
  import('./components/JourneyGame').then((m) => ({ default: m.JourneyGame }))
);
const HiddenEditorModal = lazy(() =>
  import('./components/HiddenEditorModal').then((m) => ({ default: m.HiddenEditorModal }))
);

type ViewMode = 'portfolio' | 'game';

const TRIGGER_KEYWORD = 'workbench';

export default function App() {
  const [portfolio, setPortfolio] = useState<PortfolioData>(DEFAULT_PORTFOLIO);
  const [viewMode, setViewMode] = useState<ViewMode>('portfolio');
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
    if (viewMode !== 'portfolio') {
      setViewMode('portfolio');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const ui = portfolio.uiText;

  return (
    <div className="min-h-screen bg-[#F6F7FA] text-[#0D1B2A] flex flex-col">
      {/* 3-Zone Top Bar Contract + Russian Tricolor Architectural Rule */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#D6DCE5]">
        <div className="grid grid-cols-3 h-1 w-full" aria-hidden="true">
          <div className="bg-white border-b border-[#E2E8F0]" />
          <div className="bg-[#0039A6]" />
          <div className="bg-[#D52B1E]" />
        </div>
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setViewMode('portfolio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg font-bold tracking-tight text-[#0D1B2A] whitespace-nowrap shrink-0"
          >
            {portfolio.profile.name}
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569]">
            <button
              type="button"
              onClick={() => handleNavClick('projects')}
              className="hover:text-[#0039A6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ui.navProjects}
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('experience')}
              className="hover:text-[#0039A6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ui.navExperience}
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('skills')}
              className="hover:text-[#0039A6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ui.navSkills}
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('education')}
              className="hover:text-[#0039A6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ui.navEducation}
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('activities')}
              className="hover:text-[#0039A6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ui.navActivities}
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                setViewMode((prev) => (prev === 'portfolio' ? 'game' : 'portfolio'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-4 py-2 rounded-lg bg-[#D52B1E] text-white text-xs font-medium hover:bg-[#B82217] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {viewMode === 'portfolio' ? ui.ctaPlayJourney : ui.ctaViewPortfolio}
            </button>
          </div>
        </div>
      </header>

      <div id="top" className="flex-1">
        {viewMode === 'portfolio' ? (
          <PortfolioView
            data={portfolio}
            onLaunchGame={() => {
              setViewMode('game');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <Suspense
            fallback={
              <div className="max-w-[1200px] mx-auto px-6 py-16 text-sm text-[#475569]">
                Loading mission telemetry...
              </div>
            }
          >
            <JourneyGame
              data={portfolio}
              onExitToPortfolio={() => {
                setViewMode('portfolio');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </Suspense>
        )}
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
