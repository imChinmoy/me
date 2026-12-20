import { FileText, GitBranch, MessageSquare, Moon, Sun, Terminal } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { PROFILE, type ResumeDocument } from '../data/profile';
import { magneticHover, pressHover, gsap, useGSAP } from '../lib/motion';

export type ThemeMode = 'light' | 'dark' | 'blue';

interface TopBarProps {
  theme: ThemeMode;
  onSelectTheme: (theme: ThemeMode, originEl?: HTMLElement | null) => void;
  onOpenResume: (id: ResumeDocument['id']) => void;
  onJumpToBot: () => void;
}

const THEME_OPTIONS: Array<{ id: ThemeMode; label: string; swatch: string }> = [
  { id: 'light', label: 'Cream theme', swatch: '#f4efe2' },
  { id: 'dark', label: 'Dark theme', swatch: '#0e1116' },
  { id: 'blue', label: 'Blue theme', swatch: '#0c203d' },
];

export function TopBar({
  theme,
  onSelectTheme,
  onOpenResume,
  onJumpToBot,
}: TopBarProps) {
  const resumeBtnRef = useRef<HTMLButtonElement | null>(null);
  const botBtnRef = useRef<HTMLButtonElement | null>(null);
  const progressRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const cleanups = [
      pressHover(resumeBtnRef.current),
      magneticHover(resumeBtnRef.current, 0.12),
      pressHover(botBtnRef.current),
    ];
    return () => cleanups.forEach((fn) => fn());
  }, []);

  useGSAP(() => {
    if (!progressRef.current) return;
    gsap.to(progressRef.current, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        start: 0,
        end: 'max',
        scrub: 0.25,
      },
    });
  });

  return (
    <header
      data-intro="header"
      className="sticky top-0 z-40 border-b-2 transition-colors"
      style={{
        backgroundColor: 'var(--bg-header)',
        borderColor: 'var(--border-ink)',
      }}
    >
      {/* Dynamic scroll progress bar */}
      <span
        ref={progressRef}
        aria-hidden="true"
        className="pointer-events-none block h-[3px] w-full origin-left scale-x-0"
        style={{ backgroundColor: 'var(--accent-primary)' }}
      />
      <div className="mx-auto flex h-15 max-w-[1320px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        {/* Repo-style brand breadcrumb */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="brutal-focus flex min-w-0 items-center gap-2 whitespace-nowrap rounded-full sm:gap-2.5"
        >
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2"
            style={{
              backgroundColor: 'var(--accent-primary)',
              borderColor: 'var(--border-ink)',
              color: 'var(--accent-primary-ink)',
            }}
            aria-hidden="true"
          >
            <Terminal className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <span className="truncate font-mono text-sm font-semibold tracking-tight">
            <span className="hidden sm:inline" style={{ color: 'var(--text-muted)' }}>
              {PROFILE.handle}
            </span>
            <span className="mx-1.5 hidden sm:inline" style={{ color: 'var(--text-muted)' }}>
              /
            </span>
            <span style={{ color: 'var(--text-primary)' }}>portfolio</span>
          </span>
          <span
            className="hidden items-center gap-1 rounded-full border-[1.5px] px-2.5 py-0.5 font-mono text-xs font-medium sm:inline-flex"
            style={{
              backgroundColor: 'var(--bg-inset)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <GitBranch className="h-3 w-3" strokeWidth={2} />
            main
          </span>
        </a>

        {/* Controls: Primary / Secondary / Compact 3-theme pill switcher */}
        <nav className="flex shrink-0 items-center gap-2 sm:gap-3" aria-label="Primary actions">
          <button
            ref={resumeBtnRef}
            type="button"
            onClick={() => onOpenResume('fullstack')}
            className="brutal-btn brutal-btn-primary brutal-focus px-3 py-2 sm:px-4"
          >
            <FileText className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
            <span className="hidden min-[380px]:inline">Resumes</span>
          </button>

          <button
            ref={botBtnRef}
            type="button"
            onClick={onJumpToBot}
            className="brutal-btn brutal-btn-secondary brutal-focus hidden px-4 py-2 sm:inline-flex"
          >
            <MessageSquare className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
            <span>AskMyBot</span>
          </button>

          {/* Multi-theme pill switcher: Cream / Dark / Blue */}
          <div
            className="inline-flex items-center gap-1 rounded-full border-2 p-1"
            style={{
              backgroundColor: 'var(--bg-inset)',
              borderColor: 'var(--border-ink)',
            }}
            role="group"
            aria-label="Color theme"
          >
            {THEME_OPTIONS.map((opt) => {
              const active = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={(e) => onSelectTheme(opt.id, e.currentTarget)}
                  aria-label={opt.label}
                  aria-pressed={active}
                  title={opt.label}
                  className="brutal-focus inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border-[1.5px] transition-transform hover:scale-110 active:scale-95"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : opt.swatch,
                    borderColor: active ? 'var(--border-ink)' : 'var(--border-subtle)',
                    color: active ? 'var(--accent-primary-ink)' : opt.id === 'light' ? '#141413' : '#f5efe0',
                  }}
                >
                  {opt.id === 'light' ? (
                    <Sun className="h-3 w-3" strokeWidth={2.4} />
                  ) : opt.id === 'dark' ? (
                    <Moon className="h-3 w-3" strokeWidth={2.4} />
                  ) : (
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: active ? '#061428' : '#38bdf8',
                      }}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
}
