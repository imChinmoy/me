import { FileText, Mail, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PROFILE, type ResumeDocument } from '../data/profile';

interface StickyHireBarProps {
  onOpenResume: (id: ResumeDocument['id']) => void;
}

export function StickyHireBar({ onOpenResume }: StickyHireBarProps) {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible || dismissed) return null;

  return (
    <div
      className="slide-up-bar fixed bottom-5 left-1/2 z-40 hidden w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 lg:block"
      role="region"
      aria-label="Quick contact bar"
    >
      <div
        className="brutal-card flex flex-wrap items-center justify-between gap-3 rounded-full px-5 py-3"
        style={{
          backgroundColor: 'var(--bg-surface)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full border"
            style={{
              backgroundColor: 'var(--status-dot)',
              borderColor: 'var(--border-ink)',
            }}
            aria-hidden="true"
          />
          <span className="truncate text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>
            Open to SWE, Backend &amp; Mobile roles
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenResume('fullstack')}
            className="brutal-btn brutal-btn-neutral brutal-focus hidden px-3 py-2 text-xs sm:inline-flex"
          >
            <FileText className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            <span>Resumes</span>
          </button>

          <a
            href={`mailto:${PROFILE.email}?subject=Opportunity%20for%20Chinmoy%20Senapoti`}
            className="brutal-btn brutal-btn-primary brutal-focus px-3.5 py-2 text-xs"
          >
            <Mail className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
            <span>Hire me</span>
          </a>

          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss quick contact bar"
            className="brutal-focus inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] border-[1.5px]"
            style={{
              backgroundColor: 'var(--bg-inset)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <X className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}
