import {
  Check,
  Copy,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
} from 'lucide-react';
import { useState } from 'react';
import { PROFILE, RESUMES, type ResumeDocument } from '../data/profile';

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M8 11v5M8 8v.01M12 16v-5c0-1 1-2 2.5-2S17 10 17 11v5" />
    </svg>
  );
}

interface ProfileSidebarProps {
  onOpenResume: (id: ResumeDocument['id']) => void;
}

// Restrained monochrome + primary/secondary/status ramp for repository languages
const LANG_BAR_PALETTE = [
  'var(--accent-primary)',
  'var(--text-primary)',
  'var(--accent-secondary)',
  'var(--status-dot)',
  'var(--text-muted)',
];

export function ProfileSidebar({ onOpenResume }: ProfileSidebarProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <aside className="flex flex-col gap-5 lg:sticky lg:top-20 lg:self-start">
      {/* Identity Card */}
      <div className="brutal-card p-5">
        <div className="mx-auto w-full max-w-[240px] lg:max-w-none">
          <div
            className="overflow-hidden rounded-[6px] border-2"
            style={{
              borderColor: 'var(--border-ink)',
              backgroundColor: 'var(--bg-inset)',
            }}
          >
            <img
              src={PROFILE.avatarUrl}
              alt={`Portrait illustration of ${PROFILE.name}`}
              width={512}
              height={512}
              className="aspect-square w-full object-cover"
              loading="eager"
              decoding="async"
            />
          </div>
        </div>

        {/* Clean non-overlapping status placement */}
        <div className="mt-4">
          <span className="brutal-status-pill">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: 'var(--status-dot)' }}
              aria-hidden="true"
            />
            {PROFILE.status}
          </span>

          <h1
            className="mt-3 text-[22px] font-bold leading-tight tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            {PROFILE.name}
          </h1>
          <p className="mt-1 font-mono text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            @{PROFILE.handle} · {PROFILE.role}
          </p>
          <p className="mt-3 text-[13.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {PROFILE.shortBio}
          </p>
        </div>

        {/* Primary Contact CTA + Secondary Resume PDF Triggers */}
        <div className="mt-5 flex flex-col gap-2.5">
          <a
            href={`mailto:${PROFILE.email}?subject=Opportunity%20for%20Chinmoy%20Senapoti`}
            className="brutal-btn brutal-btn-primary brutal-focus w-full px-3.5 py-2.5"
          >
            <Mail className="h-4 w-4 shrink-0" strokeWidth={2.2} />
            <span>Contact me</span>
          </a>

          <div className="grid grid-cols-2 gap-2">
            {RESUMES.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => onOpenResume(doc.id)}
                className="brutal-btn brutal-btn-neutral brutal-focus whitespace-nowrap px-2.5 py-2 text-xs"
              >
                <FileText className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                <span>{doc.id === 'fullstack' ? 'Full-Stack' : 'Mobile'}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Synced GitHub Stats */}
        <div
          className="mt-5 grid grid-cols-3 divide-x-2 rounded-[5px] border-2"
          style={{
            borderColor: 'var(--border-ink)',
            backgroundColor: 'var(--bg-inset)',
          }}
        >
          {PROFILE.stats.map((stat) => (
            <div key={stat.label} className="px-1.5 py-2.5 text-center">
              <div
                className="font-mono text-[15px] font-semibold tabular-nums"
                style={{ color: 'var(--text-primary)' }}
              >
                {stat.value}
              </div>
              <div className="mt-0.5 text-xs leading-tight" style={{ color: 'var(--text-muted)' }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Aligned Profile Info Rows */}
        <ul
          className="mt-5 flex flex-col gap-3 border-t-2 pt-4 text-[13px]"
          style={{ borderColor: 'var(--border-divider)' }}
        >
          <li className="flex items-center gap-3" style={{ color: 'var(--text-secondary)' }}>
            <MapPin className="h-4 w-4 shrink-0" strokeWidth={1.8} style={{ color: 'var(--text-muted)' }} />
            <span>{PROFILE.location}</span>
          </li>
          <li className="flex items-center gap-3" style={{ color: 'var(--text-secondary)' }}>
            <GraduationCap className="h-4 w-4 shrink-0" strokeWidth={1.8} style={{ color: 'var(--text-muted)' }} />
            <span>AKGEC · B.Tech CS ’28</span>
          </li>
          <li className="flex items-center justify-between gap-2">
            <a
              href={`mailto:${PROFILE.email}`}
              className="brutal-focus flex min-w-0 items-center gap-3 truncate rounded-sm font-mono text-xs hover:underline"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Mail className="h-4 w-4 shrink-0" strokeWidth={1.8} style={{ color: 'var(--text-muted)' }} />
              <span className="truncate">{PROFILE.email}</span>
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label={copiedEmail ? 'Email copied' : 'Copy email address'}
              title={copiedEmail ? 'Copied' : 'Copy email'}
              className="brutal-focus shrink-0 cursor-pointer rounded-[4px] border-[1.5px] p-1.5 transition-colors"
              style={{
                borderColor: 'var(--border-ink)',
                backgroundColor: copiedEmail ? 'var(--accent-secondary)' : 'var(--bg-inset)',
                color: copiedEmail ? 'var(--accent-secondary-ink)' : 'var(--text-primary)',
              }}
            >
              {copiedEmail ? (
                <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={1.9} />
              )}
            </button>
          </li>
          <li className="flex items-center gap-3">
            <GitHubIcon className="h-4 w-4 shrink-0" />
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="brutal-focus rounded-sm font-mono text-xs hover:underline"
              style={{ color: 'var(--text-secondary)' }}
            >
              github.com/{PROFILE.handle}
            </a>
          </li>
          <li className="flex items-center gap-3">
            <LinkedInIcon className="h-4 w-4 shrink-0" />
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="brutal-focus truncate rounded-sm font-mono text-xs hover:underline"
              style={{ color: 'var(--text-secondary)' }}
            >
              {PROFILE.linkedinLabel}
            </a>
          </li>
        </ul>
      </div>

      {/* Synced Top Languages (harmonized palette) */}
      <div className="brutal-card-quiet p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>
            GitHub languages
          </h2>
          <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
            live repos
          </span>
        </div>

        <div
          className="mt-3 flex h-3 w-full overflow-hidden rounded-[3px] border-2"
          style={{ borderColor: 'var(--border-ink)' }}
          role="img"
          aria-label="GitHub repository language distribution"
        >
          {PROFILE.languages.map((lang, idx) => (
            <div
              key={lang.name}
              style={{
                width: `${lang.percent}%`,
                backgroundColor: LANG_BAR_PALETTE[idx % LANG_BAR_PALETTE.length],
              }}
              title={`${lang.name}: ${lang.percent}%`}
            />
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
          {PROFILE.languages.map((lang, idx) => (
            <div key={lang.name} className="flex items-center justify-between gap-1.5 text-xs">
              <span className="flex min-w-0 items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-[2px] border"
                  style={{
                    backgroundColor: LANG_BAR_PALETTE[idx % LANG_BAR_PALETTE.length],
                    borderColor: 'var(--border-ink)',
                  }}
                  aria-hidden="true"
                />
                <span className="truncate">{lang.name}</span>
              </span>
              <span className="font-mono text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                {lang.percent}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
