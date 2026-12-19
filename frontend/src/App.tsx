import { useEffect, useRef, useState } from 'react';
import { AskMyBot } from './components/AskMyBot';
import { ContributionGrid } from './components/ContributionGrid';
import { OverviewSections } from './components/OverviewSections';
import { ProfileSidebar } from './components/ProfileSidebar';
import { ResumeModal } from './components/ResumeModal';
import { TopBar, type ThemeMode } from './components/TopBar';
import { PROFILE, type ResumeDocument } from './data/profile';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem('portfolio-theme');
  if (saved === 'light' || saved === 'dark') return saved;
  return 'light';
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [activeResumeId, setActiveResumeId] = useState<ResumeDocument['id'] | null>(null);
  const [queuedPrompt, setQueuedPrompt] = useState<{ id: number; text: string } | null>(null);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('portfolio-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const jumpToBot = () => {
    const el = document.getElementById('askmybot');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      composerRef.current?.focus({ preventScroll: true });
    }, 280);
  };

  const askAbout = (promptText: string) => {
    setQueuedPrompt({ id: Date.now(), text: promptText });
    jumpToBot();
  };

  return (
    <div id="top" className="flex min-h-screen flex-col">
      <TopBar
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenResume={setActiveResumeId}
        onJumpToBot={jumpToBot}
      />

      <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[296px_minmax(0,1fr)] lg:gap-7">
          {/* Left GitHub-style Profile Rail */}
          <ProfileSidebar onOpenResume={setActiveResumeId} />

          {/* Right Column: Minimal Index -> Centerpiece AskMyBot -> Live GitHub Heatmap */}
          <div className="flex min-w-0 flex-col gap-6">
            <OverviewSections onAskAbout={askAbout} />

            <AskMyBot
              queuedPrompt={queuedPrompt}
              onQueuedPromptHandled={() => setQueuedPrompt(null)}
              composerRef={composerRef}
              onOpenResume={setActiveResumeId}
            />

            <ContributionGrid />
          </div>
        </div>
      </main>

      <footer
        className="mt-10 border-t-2"
        style={{
          backgroundColor: 'var(--bg-header)',
          borderColor: 'var(--border-ink)',
        }}
      >
        <div
          className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 py-4 font-mono text-xs sm:px-6 lg:px-8"
          style={{ color: 'var(--text-muted)' }}
        >
          <span>
            {PROFILE.name} · @{PROFILE.handle}
          </span>
          <span>
            Heatmap auto-synced via GitHub Actions · Phase 2 FastAPI RAG in{' '}
            <code className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              askmybot/
            </code>
          </span>
        </div>
      </footer>

      <ResumeModal
        activeResumeId={activeResumeId}
        onSelectResume={setActiveResumeId}
        onClose={() => setActiveResumeId(null)}
      />
    </div>
  );
}
