import { FileText, GitBranch, Moon, Sun, Terminal } from 'lucide-react';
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
      <div className="mx-auto flex h-15 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Repo-style brand breadcrumb */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="brutal-focus flex items-center gap-2.5 whitespace-nowrap rounded-sm"
        >
          <span
            className="flex h-8 w-8 items-center justify-center rounded-[5px] border-2"
            style={{
              backgroundColor: 'var(--accent-primary)',
              borderColor: 'var(--border-ink)',
              color: 'var(--accent-primary-ink)',
            }}
          >
            <Terminal className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <span className="font-mono text-sm font-semibold tracking-tight">
            <span style={{ color: 'var(--text-muted)' }}>{PROFILE.handle}</span>
            <span className="mx-1.5" style={{ color: 'var(--text-muted)' }}>
              /
            </span>
            <span style={{ color: 'var(--text-primary)' }}>portfolio</span>
          </span>
          <span
            className="hidden items-center gap-1 rounded-[4px] border-[1.5px] px-2 py-0.5 font-mono text-[11px] font-medium sm:inline-flex"
            style={{
              backgroundColor: 'var(--bg-inset)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <GitBranch className="h-3 w-3" strokeWidth={1.8} />
            main
          </span>
        </a>

        {/* Minimal actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenResume('fullstack')}
            className="brutal-btn hidden px-3 py-1.5 font-mono text-xs sm:inline-flex"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
            }}
          >
            <FileText className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Resumes</span>
          </button>

          <button
            type="button"
            onClick={onJumpToBot}
            className="brutal-btn px-3 py-1.5 text-xs sm:text-sm"
            style={{
              backgroundColor: 'var(--accent-lime)',
              color: 'var(--accent-lime-ink)',
            }}
          >
            <span>AskMyBot</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'cream light'} theme`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'cream light'} theme`}
            className="brutal-btn px-2.5 py-1.5 font-mono text-xs"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
            }}
          >
            {theme === 'light' ? (
              <>
                <Moon className="h-3.5 w-3.5" strokeWidth={2} />
                <span className="hidden sm:inline">Dark</span>
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5" strokeWidth={2} />
                <span className="hidden sm:inline">Cream</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
