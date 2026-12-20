import { useEffect, useRef, useState } from 'react';
import { AskMyBot } from './components/AskMyBot';
import { ContributionGrid } from './components/ContributionGrid';
import { KineticMarquee } from './components/KineticMarquee';
import { MobileBottomDock } from './components/MobileBottomDock';
import { MobileHeroStrip } from './components/MobileHeroStrip';
import { OverviewSections } from './components/OverviewSections';
import { ProfileSidebar } from './components/ProfileSidebar';
import { ResumeModal } from './components/ResumeModal';
import { StickyHireBar } from './components/StickyHireBar';
import { TopBar, type ThemeMode } from './components/TopBar';
import { PROFILE, type ResumeDocument } from './data/profile';
import {
  DURATION,
  EASE,
  gsap,
  hasSeenIntro,
  markIntroSeen,
  prefersReducedMotion,
  useGSAP,
} from './lib/motion';
import {
  applyThemeMetaAndFavicon,
  transitionThemeWithCircle,
} from './lib/themeFavicon';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem('portfolio-theme');
  if (saved === 'light' || saved === 'dark' || saved === 'blue') return saved;
  return 'light';
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [activeResumeId, setActiveResumeId] = useState<ResumeDocument['id'] | null>(null);
  const [queuedPrompt, setQueuedPrompt] = useState<{ id: number; text: string } | null>(null);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  // Sync theme attribute, localStorage, dynamic favicon, and theme-color meta
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    applyThemeMetaAndFavicon(theme);
    try {
      window.localStorage.setItem('portfolio-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Listen to OS prefers-color-scheme changes when no explicit manual preference is stored
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      try {
        if (!window.localStorage.getItem('portfolio-theme-manual')) {
          setTheme(e.matches ? 'dark' : 'light');
        }
      } catch {
        // Ignore storage errors
      }
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // One-time load intro timeline (<1.4s), skipped on repeat visits within the same session
  useGSAP(
    () => {
      if (hasSeenIntro()) return;
      const reduced = prefersReducedMotion();
      markIntroSeen();

      const tl = gsap.timeline({
        defaults: { ease: EASE.out },
      });

      if (reduced) {
        tl.from('[data-intro]', {
          opacity: 0,
          duration: DURATION.fast,
          stagger: 0.04,
          clearProps: 'opacity',
        });
        return;
      }

      tl.from('[data-intro="header"]', {
        y: -18,
        opacity: 0,
        duration: 0.36,
        clearProps: 'transform,opacity',
      })
        .from(
          '[data-intro="sidebar"]',
          {
            y: 26,
            opacity: 0,
            duration: 0.48,
            clearProps: 'transform,opacity',
          },
          '-=0.22'
        )
        .from(
          '[data-intro="heading-line"]',
          {
            yPercent: 100,
            opacity: 0,
            duration: 0.42,
            stagger: 0.07,
            clearProps: 'transform,opacity',
          },
          '-=0.34'
        );
    },
    { scope: rootRef }
  );

  const selectTheme = (next: ThemeMode, originEl?: HTMLElement | null) => {
    if (next === theme) return;
    try {
      window.localStorage.setItem('portfolio-theme-manual', '1');
    } catch {
      // Ignore storage errors
    }
    transitionThemeWithCircle(originEl ?? null, () => {
      setTheme(next);
    });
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
    <div ref={rootRef} id="top" className="flex min-h-screen flex-col">
      <TopBar
        theme={theme}
        onSelectTheme={selectTheme}
        onOpenResume={setActiveResumeId}
        onJumpToBot={jumpToBot}
      />

      <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[304px_minmax(0,1fr)] lg:gap-8">
          {/* Desktop sticky sculpted Profile Rail (hidden on mobile where MobileHeroStrip renders) */}
          <ProfileSidebar theme={theme} onOpenResume={setActiveResumeId} />

          {/* Main Column: AskMyBot SPOTLIGHT FIRST (both desktop & mobile!) */}
          <div className="flex min-w-0 flex-col gap-6 sm:gap-7">
            <MobileHeroStrip theme={theme} onOpenResume={setActiveResumeId} />

            <AskMyBot
              queuedPrompt={queuedPrompt}
              onQueuedPromptHandled={() => setQueuedPrompt(null)}
              composerRef={composerRef}
              onOpenResume={setActiveResumeId}
            />

            <KineticMarquee />

            <OverviewSections onAskAbout={askAbout} />

            <ContributionGrid />
          </div>
        </div>
      </main>

      <footer
        className="mt-12 border-t-2 pb-28 lg:pb-24"
        style={{
          backgroundColor: 'var(--bg-header)',
          borderColor: 'var(--border-ink)',
        }}
      >
        <div
          className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 py-5 font-mono text-xs sm:px-6 lg:px-8"
          style={{ color: 'var(--text-muted)' }}
        >
          <span>
            {PROFILE.name} · @{PROFILE.handle}
          </span>
          <span>
            GitHub heatmap synced daily via Actions · FastAPI RAG backend in{' '}
            <code className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              askmybot/
            </code>
          </span>
        </div>
      </footer>

      <StickyHireBar onOpenResume={setActiveResumeId} />
      <MobileBottomDock onOpenResume={setActiveResumeId} onJumpToBot={jumpToBot} />

      <ResumeModal
        activeResumeId={activeResumeId}
        onSelectResume={setActiveResumeId}
        onClose={() => setActiveResumeId(null)}
      />
    </div>
  );
}
