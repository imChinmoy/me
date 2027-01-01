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
      const nearBottom =
        window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 480;
      setVisible(window.scrollY > 680 && !nearBottom);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible || dismissed) return null;

  return (
    <div
      className="msg-enter fixed bottom-5 left-1/2 z-40 hidden w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 lg:block"
      role="region"
      aria-label="Quick contact bar"
    >
      <div
        className="flex items-center justify-between gap-3 rounded-full border px-5 py-2.5 backdrop-blur-xl"
        style={{
          backgroundColor: 'rgba(17, 22, 34, 0.9)',
          borderColor: 'var(--border-strong)',
          boxShadow: '0 24px 50px -16px rgba(0, 0, 0, 0.85)',
        }}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="status-pulse h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: 'var(--accent-lime)' }}
            aria-hidden="true"
          />
          <span className="truncate text-[13px] font-semibold text-white">
            Open to SWE, Backend &amp; Mobile roles
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenResume('fullstack')}
            className="pill-btn pill-btn-dark studio-focus px-3.5 py-2 text-xs"
          >
            <FileText className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            <span>CV</span>
          </button>

          <a
            href={`mailto:${PROFILE.email}?subject=Opportunity%20for%20Chinmoy%20Senapoti`}
            className="pill-btn pill-btn-lime studio-focus px-4 py-2 text-xs"
          >
            <Mail className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
            <span>Hire me</span>
          </a>

          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss quick contact bar"
            className="pill-btn pill-btn-dark studio-focus h-8 w-8 p-0"
          >
            <X className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}
