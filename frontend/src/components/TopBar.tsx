import { FileText, GitBranch, MessageSquare, Moon, Sun, Terminal } from 'lucide-react';
import { PROFILE, type ResumeDocument } from '../data/profile';

export type ThemeMode = 'light' | 'dark';

interface TopBarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenResume: (id: ResumeDocument['id']) => void;
  onJumpToBot: () => void;
}

export function TopBar({
  theme,
  onToggleTheme,
  onOpenResume,
  onJumpToBot,
}: TopBarProps) {
  return (
    <header
      className="sticky top-0 z-40 border-b-2 transition-colors"
      style={{
        backgroundColor: 'var(--bg-header)',
        borderColor: 'var(--border-ink)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        {/* Repo-style brand breadcrumb */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="brutal-focus flex min-w-0 items-center gap-2 whitespace-nowrap rounded-sm sm:gap-2.5"
        >
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] border-2"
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
            className="hidden items-center gap-1 rounded-[4px] border-[1.5px] px-2 py-0.5 font-mono text-xs font-medium sm:inline-flex"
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

        {/* Controls with clear Primary / Secondary / Utility hierarchy */}
        <nav className="flex shrink-0 items-center gap-2 sm:gap-3" aria-label="Primary actions">
          <button
            type="button"
            onClick={() => onOpenResume('fullstack')}
            className="brutal-btn brutal-btn-primary brutal-focus px-3 py-2 sm:px-3.5"
          >
            <FileText className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
            <span>Resumes</span>
          </button>

          <button
            type="button"
            onClick={onJumpToBot}
            className="brutal-btn brutal-btn-neutral brutal-focus hidden px-3.5 py-2 sm:inline-flex"
          >
            <MessageSquare className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            <span>AskMyBot</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'cream light'} theme`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'cream light'} theme`}
            className="brutal-focus inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[5px] border-2 transition-colors hover:opacity-85"
            style={{
              backgroundColor: 'var(--bg-inset)',
              borderColor: 'var(--border-ink)',
              color: 'var(--text-primary)',
            }}
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" strokeWidth={2} />
            ) : (
              <Sun className="h-4 w-4" strokeWidth={2} />
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
