import { useEffect, useRef, useState } from 'react';
import { HiddenEditorModal } from './components/HiddenEditorModal';
import { JourneyGame } from './components/JourneyGame';
import { PortfolioView } from './components/PortfolioView';
import { DEFAULT_PORTFOLIO, sanitizePortfolio, type PortfolioData } from './data/defaultPortfolio';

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

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111827] flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#F8F9FA]/95 backdrop-blur-sm border-b border-[#E4E4E7]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setViewMode('portfolio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0"
          >
            {portfolio.profile.name}
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52525B]">
            <button
              type="button"
              onClick={() => handleNavClick('projects')}
              className="hover:text-[#111827] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Projects
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('experience')}
              className="hover:text-[#111827] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Experience
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('skills')}
              className="hover:text-[#111827] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Skills
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('education')}
              className="hover:text-[#111827] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Education
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('activities')}
              className="hover:text-[#111827] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Activities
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
              className="px-4 py-2 rounded-lg bg-[#111827] text-white text-xs font-medium hover:bg-[#27272A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {viewMode === 'portfolio' ? 'Play Journey' : 'View Portfolio'}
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
          <JourneyGame
            data={portfolio}
            onExitToPortfolio={() => {
              setViewMode('portfolio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </div>

      {/* Silent Easter Egg Editor (only renders when triggered via typed keyword) */}
      <HiddenEditorModal
        isOpen={editorOpen}
        data={portfolio}
        onClose={() => setEditorOpen(false)}
        onSaveData={(updated) => setPortfolio(updated)}
      />
    </div>
  );
}
