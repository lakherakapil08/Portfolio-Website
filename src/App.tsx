import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Download, Moon, Sun } from 'lucide-react';
import { PortfolioView } from './components/PortfolioView';
import { DEFAULT_PORTFOLIO, type PortfolioData } from './data/defaultPortfolio';
import { triggerResumeDownload } from './utils/downloadResume';

const HiddenEditorModal = lazy(() =>
  import('./components/HiddenEditorModal').then((m) => ({ default: m.HiddenEditorModal }))
);

const TRIGGER_KEYWORD = 'workbench';

export default function App() {
  const [portfolio, setPortfolio] = useState<PortfolioData>(DEFAULT_PORTFOLIO);
  const [sessionResumeBlobUrl, setSessionResumeBlobUrl] = useState<string | null>(null);
  const [downloadingResume, setDownloadingResume] = useState(false);
  const [isNightMode, setIsNightMode] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);

  const keyBufferRef = useRef('');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isNightMode);
  }, [isNightMode]);

  useEffect(() => {
    return () => {
      if (sessionResumeBlobUrl) {
        URL.revokeObjectURL(sessionResumeBlobUrl);
      }
    };
  }, [sessionResumeBlobUrl]);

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

  const handleResumeDownload = async () => {
    if (downloadingResume) return;
    setDownloadingResume(true);
    try {
      await triggerResumeDownload(portfolio, sessionResumeBlobUrl);
    } finally {
      setDownloadingResume(false);
    }
  };

  const ui = portfolio.uiText;

  return (
    <div className="min-h-screen bg-[#F8F7F4] blueprint-grid text-[#0D1B2A] dark:text-[#F8FAFC] flex flex-col">
      {/* 3-Zone Top Bar + Stacked Russian Tricolor Orbital Stripe */}
      <header className="sticky top-0 z-40 bg-[#F8F7F4]/95 dark:bg-[#060C1C]/90 backdrop-blur-md border-b-[1.5px] border-[#0039A6] dark:border-[#3B82F6] transition-colors">
        <div className="w-full" aria-hidden="true">
          <div className="h-[3px] bg-white border-b border-[#CBD5E1]/60 dark:border-transparent" />
          <div className="h-[3px] bg-[#0039A6]" />
          <div className="h-[3px] bg-[#D52B1E]" />
        </div>
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-6">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="dossier-heading text-sm sm:text-lg text-[#0039A6] dark:text-[#F8FAFC] whitespace-nowrap shrink-0"
          >
            {portfolio.profile.name}
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-7 font-mono text-xs uppercase tracking-wider font-medium text-[#1E293B] dark:text-[#CBD5E1]">
            <button
              type="button"
              onClick={() => handleNavClick('projects')}
              className="hover:text-[#0039A6] dark:hover:text-[#60A5FA] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ui.navProjects}
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('experience')}
              className="hover:text-[#0039A6] dark:hover:text-[#60A5FA] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ui.navExperience}
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('skills')}
              className="hover:text-[#0039A6] dark:hover:text-[#60A5FA] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ui.navSkills}
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('education')}
              className="hover:text-[#0039A6] dark:hover:text-[#60A5FA] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ui.navEducation}
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('activities')}
              className="hover:text-[#0039A6] dark:hover:text-[#60A5FA] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ui.navActivities}
            </button>
          </nav>

          {/* Zone 3: SIGNAL ACTIVE + Night View Toggle + Resume Download CTA */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <span
              className="hidden xl:inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-[#D52B1E] dark:text-[#F87171] whitespace-nowrap shrink-0"
              aria-label="Signal Active"
            >
              <span className="signal-led inline-block w-2 h-2 rounded-full bg-[#D52B1E]" aria-hidden="true" />
              <span>SIGNAL ACTIVE</span>
            </span>

            <button
              type="button"
              onClick={() => setIsNightMode((prev) => !prev)}
              aria-pressed={isNightMode}
              aria-label={isNightMode ? 'Switch to Day View' : 'Switch to Night View'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[2px] border-[1.5px] border-[#0039A6] dark:border-[#60A5FA] bg-white dark:bg-[#0D1B2A] text-[#0039A6] dark:text-[#E2E8F0] font-mono text-xs font-semibold uppercase tracking-wider hover:bg-[#0039A6] hover:text-white dark:hover:bg-[#1E3A8A] hover:shadow-[3px_3px_0px_#D52B1E] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isNightMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#FBBF24]" aria-hidden="true" />
                  <span>Day View</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Night View</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleResumeDownload}
              disabled={downloadingResume}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-[2px] border-[1.5px] border-[#0039A6] dark:border-[#60A5FA] bg-[#D52B1E] text-white font-mono text-xs font-semibold uppercase tracking-wider hover:bg-[#B82217] hover:shadow-[3px_3px_0px_#0039A6] dark:hover:shadow-[3px_3px_0px_#60A5FA] transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{downloadingResume ? 'PDF...' : ui.downloadResumeLabel || 'Resume'}</span>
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
            onSaveData={(updated, newResumeBlobUrl) => {
              setPortfolio(updated);
              if (newResumeBlobUrl !== undefined) {
                setSessionResumeBlobUrl(newResumeBlobUrl);
              } else if (!updated.profile.resumeUrl) {
                setSessionResumeBlobUrl(null);
              }
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
