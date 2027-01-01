import {
  Activity,
  ArrowUpRight,
  Check,
  ChevronDown,
  Compass,
  Copy,
  FileText,
  FolderKanban,
  Mail,
  MessageSquare,
} from 'lucide-react';
import { useState } from 'react';
import { PROFILE, RESUMES, type ResumeDocument } from '../data/profile';
import {
  GlideTabs,
  LiquidIconButton,
  MagneticButton,
  OriginAwareMenu,
} from './ui/TactileUI';

export type ThemeMode = 'light' | 'dark' | 'blue';
export type PortalView = 'overview' | 'projects' | 'askmybot' | 'activity' | 'contact';

export const PORTAL_TABS: Array<{
  id: PortalView;
  label: string;
  shortLabel: string;
  icon: typeof Compass;
}> = [
  { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: Compass },
  { id: 'projects', label: 'Projects', shortLabel: 'Work', icon: FolderKanban },
  { id: 'askmybot', label: 'AskMyBot', shortLabel: 'Bot', icon: MessageSquare },
  { id: 'activity', label: 'Activity', shortLabel: 'Stats', icon: Activity },
  { id: 'contact', label: 'Contact', shortLabel: 'Hire', icon: Mail },
];

interface TopBarProps {
  activeView: PortalView;
  onSelectView: (view: PortalView) => void;
  onOpenResume: (id: ResumeDocument['id']) => void;
}

export function TopBar({ activeView, onSelectView, onOpenResume }: TopBarProps) {
  const [liked, setLiked] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('portfolio-liked') === '1';
    } catch {
      return false;
    }
  });
  const [copiedEmail, setCopiedEmail] = useState(false);

  const toggleLike = () => {
    setLiked((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('portfolio-liked', next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleCopyEmail = async (close: () => void) => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => {
        setCopiedEmail(false);
        close();
      }, 650);
    } catch {
      close();
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <header className="studio-nav sticky top-0 z-50">
      <div className="mx-auto flex h-[62px] max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Wordmark + Live Level */}
        <button
          type="button"
          onClick={() => onSelectView('overview')}
          className="studio-focus flex shrink-0 cursor-pointer items-center gap-3 rounded-lg"
        >
          <span className="font-marker text-[21px] tracking-tight text-white sm:text-[23px]">
            CHINMOY<span style={{ color: 'var(--accent-lime)' }}>.</span>
          </span>
          <span
            className="hidden items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold xl:inline-flex"
            style={{
              borderColor: 'rgba(124, 255, 107, 0.3)',
              backgroundColor: 'rgba(124, 255, 107, 0.08)',
              color: 'var(--accent-lime)',
            }}
          >
            <span
              className="status-pulse h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: 'var(--accent-lime)' }}
              aria-hidden="true"
            />
            STUDIO · LVL 28
          </span>
        </button>

        {/* Center: Gliding Tab Pill with Squash Behaviour */}
        <div className="hidden lg:block">
          <GlideTabs
            items={PORTAL_TABS}
            value={activeView}
            onChange={onSelectView}
            ariaLabel="Portal views"
            role="navigation"
          />
        </div>

        {/* Right: Liquid Heart + Origin-Aware CV/Quick Menu + Magnetic Hire CTA */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <LiquidIconButton
            kind="heart"
            active={liked}
            count={liked ? 43 : 42}
            onToggle={toggleLike}
            ariaLabel={liked ? 'Remove appreciation heart' : 'Send appreciation heart'}
          />

          <OriginAwareMenu
            align="right"
            trigger={({ open, toggle }) => (
              <MagneticButton
                type="button"
                onClick={toggle}
                aria-expanded={open}
                className="pill-btn pill-btn-dark studio-focus px-3.5 py-2 font-mono text-xs font-semibold"
              >
                <span>CV</span>
                <ChevronDown
                  className="h-3.5 w-3.5 transition-transform duration-200"
                  style={{
                    color: 'var(--accent-lime)',
                    transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
                  }}
                />
              </MagneticButton>
            )}
          >
            {(close) => (
              <div className="flex flex-col gap-1">
                <p
                  className="px-2.5 pb-1 pt-1 font-mono text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Quick Actions
                </p>
                {RESUMES.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => {
                      close();
                      onOpenResume(doc.id);
                    }}
                    className="studio-focus flex cursor-pointer items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-white transition-colors hover:bg-white/8"
                  >
                    <span className="flex items-center gap-2.5">
                      <FileText className="h-3.5 w-3.5" style={{ color: 'var(--accent-lime)' }} />
                      <span>{doc.shortLabel}</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                  </button>
                ))}
                <div className="my-1 border-t" style={{ borderColor: 'var(--border-subtle)' }} />
                <button
                  type="button"
                  onClick={() => void handleCopyEmail(close)}
                  className="studio-focus flex cursor-pointer items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-white transition-colors hover:bg-white/8"
                >
                  <span className="flex items-center gap-2.5">
                    {copiedEmail ? (
                      <Check className="h-3.5 w-3.5" style={{ color: 'var(--accent-lime)' }} />
                    ) : (
                      <Copy className="h-3.5 w-3.5" style={{ color: 'var(--accent-cyan)' }} />
                    )}
                    <span>{copiedEmail ? 'Email copied' : 'Copy email'}</span>
                  </span>
                </button>
              </div>
            )}
          </OriginAwareMenu>

          <MagneticButton
            type="button"
            onClick={() => onSelectView('contact')}
            className="pill-btn pill-btn-lime studio-focus hidden px-4 py-2 text-xs font-bold sm:inline-flex"
          >
            Hire me
          </MagneticButton>
        </div>
      </div>
    </header>
  );
}
