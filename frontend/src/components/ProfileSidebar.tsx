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
      strokeWidth="1.8"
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
      strokeWidth="1.8"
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
    <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
      {/* Compact GitHub-style Identity Card */}
      <div className="brutal-card p-4 sm:p-5">
        <div className="relative mx-auto w-full max-w-[236px] lg:max-w-none">
          <div
            className="overflow-hidden rounded-[6px] border-2"
            style={{
              borderColor: 'var(--border-ink)',
              backgroundColor: 'var(--bg-inset)',
            }}
          >
            <img
              src={PROFILE.avatarUrl}
              alt={`${PROFILE.name} portrait`}
              className="aspect-square w-full object-cover"
              loading="eager"
            />
          </div>
          <div
            className="absolute -bottom-2.5 right-2 inline-flex items-center gap-1.5 rounded-[4px] border-2 px-2 py-0.5 font-mono text-[10px] font-semibold"
            style={{
              backgroundColor: 'var(--accent-marigold)',
              color: 'var(--accent-marigold-ink)',
              borderColor: 'var(--border-ink)',
              boxShadow: '2px 2px 0 0 var(--shadow-color)',
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full border"
              style={{
                backgroundColor: '#2A9D5C',
                borderColor: '#141413',
              }}
            />
            {PROFILE.status}
          </div>
        </div>

        <div className="mt-5">
          <h1
            className="text-xl font-bold leading-tight tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            {PROFILE.name}
          </h1>
          <p className="mt-0.5 font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
            @{PROFILE.handle} · {PROFILE.role}
          </p>
          <p className="mt-2.5 text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {PROFILE.shortBio}
          </p>
        </div>

        {/* Resume PDFs (dual tailored resumes) */}
        <div className="mt-4">
          <div className="mb-1.5 font-mono text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>
            Resume PDFs
          </div>
          <div className="grid grid-cols-2 gap-2">
            {RESUMES.map((doc, idx) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => onOpenResume(doc.id)}
                className="brutal-btn whitespace-nowrap px-2.5 py-2 text-xs"
                style={{
                  backgroundColor: idx === 0 ? 'var(--accent-primary)' : 'var(--bg-inset)',
                  color: idx === 0 ? 'var(--accent-primary-ink)' : 'var(--text-primary)',
                }}
              >
                <FileText className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                <span>{doc.id === 'fullstack' ? 'Full-Stack' : 'Mobile'}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Real GitHub Stats Strip */}
        <div
          className="mt-4 grid grid-cols-3 divide-x-2 rounded-[5px] border-2"
          style={{
            borderColor: 'var(--border-ink)',
            backgroundColor: 'var(--bg-inset)',
          }}
        >
          {PROFILE.stats.map((stat) => (
            <div key={stat.label} className="px-1.5 py-2 text-center">
              <div
                className="font-mono text-sm font-semibold tabular-nums"
                style={{ color: 'var(--text-primary)' }}
              >
                {stat.value}
              </div>
              <div className="mt-0.5 text-[10px] leading-tight" style={{ color: 'var(--text-muted)' }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Essential Meta Links */}
        <ul
          className="mt-4 flex flex-col gap-2 border-t-2 pt-3.5 text-xs"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <li className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
            <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
            <span>{PROFILE.location}</span>
          </li>
          <li className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
            <GraduationCap className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
            <span>AKGEC · B.Tech CS ’28</span>
          </li>
          <li className="flex items-center justify-between gap-2">
            <a
              href={`mailto:${PROFILE.email}`}
              className="brutal-focus flex min-w-0 items-center gap-2 truncate rounded-sm font-mono text-[11px] hover:underline"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Mail className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
              <span className="truncate">{PROFILE.email}</span>
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email address"
              title={copiedEmail ? 'Copied' : 'Copy email'}
              className="brutal-focus shrink-0 cursor-pointer rounded-[4px] border p-1"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: copiedEmail ? 'var(--accent-lime)' : 'var(--bg-inset)',
                color: copiedEmail ? 'var(--accent-lime-ink)' : 'var(--text-secondary)',
              }}
            >
              {copiedEmail ? (
                <Check className="h-3 w-3" strokeWidth={2.2} />
              ) : (
                <Copy className="h-3 w-3" strokeWidth={1.8} />
              )}
            </button>
          </li>
          <li className="flex items-center gap-2">
            <GitHubIcon className="h-3.5 w-3.5 shrink-0" />
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="brutal-focus rounded-sm font-mono text-[11px] hover:underline"
              style={{ color: 'var(--text-secondary)' }}
            >
              github.com/{PROFILE.handle}
            </a>
          </li>
          <li className="flex items-center gap-2">
            <LinkedInIcon className="h-3.5 w-3.5 shrink-0" />
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="brutal-focus truncate rounded-sm font-mono text-[11px] hover:underline"
              style={{ color: 'var(--text-secondary)' }}
            >
              {PROFILE.linkedinLabel}
            </a>
          </li>
        </ul>
      </div>

      {/* Synced Top Languages */}
      <div className="brutal-card-dark-pop p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
            GitHub languages
          </h2>
          <span className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
            live repos
          </span>
        </div>

        <div
          className="mt-2.5 flex h-3 w-full overflow-hidden rounded-[3px] border-2"
          style={{ borderColor: 'var(--border-ink)' }}
          role="img"
          aria-label="GitHub repository language distribution"
        >
          {PROFILE.languages.map((lang) => (
            <div
              key={lang.name}
              style={{
                width: `${lang.percent}%`,
                backgroundColor: lang.color,
              }}
              title={`${lang.name}: ${lang.percent}%`}
            />
          ))}
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-x-2.5 gap-y-1.5">
          {PROFILE.languages.map((lang) => (
            <div key={lang.name} className="flex items-center justify-between gap-1.5 text-[11px]">
              <span className="flex min-w-0 items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                <span
                  className="h-2 w-2 shrink-0 rounded-[2px] border"
                  style={{
                    backgroundColor: lang.color,
                    borderColor: 'var(--border-ink)',
                  }}
                />
                <span className="truncate">{lang.name}</span>
              </span>
              <span className="font-mono text-[10px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
                {lang.percent}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
