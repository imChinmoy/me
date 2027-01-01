import {
  ArrowUp,
  Check,
  Copy,
  FileText,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { PROFILE, type ResumeDocument } from '../data/profile';
import { GitHubIcon, LinkedInIcon } from './SocialIcons';

interface ContactFooterProps {
  onOpenResume: (id: ResumeDocument['id']) => void;
}

export function ContactFooter({ onOpenResume }: ContactFooterProps) {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sentNotice, setSentNotice] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      name.trim() ? `Portfolio inquiry from ${name.trim()}` : 'Opportunity for Chinmoy Senapoti'
    );
    const body = encodeURIComponent(
      `${message.trim()}\n\n—\nFrom: ${name.trim() || 'Visitor'}\nEmail: ${email.trim() || 'N/A'}`
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    setSentNotice(true);
    window.setTimeout(() => setSentNotice(false), 3500);
  };

  return (
    <footer
      id="contact"
      className="mt-24 scroll-mt-24 border-t pb-24 pt-20 lg:pb-16"
      style={{
        backgroundColor: 'var(--bg-deep)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]">
          {/* Left: sdcreations.co.in signature CTA headline */}
          <div className="flex flex-col items-start">
            <span
              className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider"
              style={{
                borderColor: 'rgba(124, 255, 107, 0.32)',
                backgroundColor: 'rgba(124, 255, 107, 0.08)',
                color: 'var(--accent-lime)',
              }}
            >
              <span
                className="status-pulse h-2 w-2 rounded-full"
                style={{ backgroundColor: 'var(--accent-lime)' }}
                aria-hidden="true"
              />
              Open for Software Engineering &amp; Mobile Roles
            </span>

            <h2 className="font-marker mt-6 text-4xl leading-[1.08] text-white sm:text-5xl md:text-6xl">
              LET&apos;S BUILD
              <br />
              SOMETHING{' '}
              <span className="lime-outline-pill lime-text-glow mt-1 -rotate-1">
                DOPE!
              </span>
            </h2>

            <p
              className="mt-6 max-w-md text-[15px] leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              Have a backend, full-stack, or Flutter/Android opening, or want to
              talk architecture on Kairos, OrderUp, Ixia, or Irys? Reach out directly.
            </p>

            {/* Copyable Email + Location pills */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopy}
                className="studio-focus inline-flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-colors hover:border-[#7CFF6B]/50"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                }}
              >
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-lg"
                  style={{
                    backgroundColor: 'rgba(124, 255, 107, 0.14)',
                    color: 'var(--accent-lime)',
                  }}
                >
                  <Mail className="h-3.5 w-3.5" strokeWidth={2.2} />
                </span>
                <span className="font-mono text-xs font-semibold text-white sm:text-sm">
                  {PROFILE.email}
                </span>
                <span
                  className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase"
                  style={{
                    backgroundColor: copied
                      ? 'var(--accent-lime)'
                      : 'rgba(124, 255, 107, 0.14)',
                    color: copied ? '#070B13' : 'var(--accent-lime)',
                  }}
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3" strokeWidth={2.5} />
                      COPIED
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" strokeWidth={2.2} />
                      COPY
                    </>
                  )}
                </span>
              </button>

              <span
                className="inline-flex items-center gap-2 rounded-2xl border px-4 py-3 font-mono text-xs font-medium"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--accent-cyan)' }} />
                {PROFILE.location}
              </span>
            </div>

            {/* Profile Pills */}
            <div className="mt-7">
              <p
                className="mb-3 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: 'var(--text-muted)' }}
              >
                Professional Profiles
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="pill-btn pill-btn-dark studio-focus px-4 py-2.5 text-xs"
                >
                  <GitHubIcon className="h-3.5 w-3.5" style={{ color: 'var(--accent-lime)' }} />
                  <span>GitHub</span>
                </a>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="pill-btn pill-btn-dark studio-focus px-4 py-2.5 text-xs"
                >
                  <LinkedInIcon className="h-3.5 w-3.5" style={{ color: 'var(--accent-cyan)' }} />
                  <span>LinkedIn</span>
                </a>
                <button
                  type="button"
                  onClick={() => onOpenResume('fullstack')}
                  className="pill-btn pill-btn-dark studio-focus px-4 py-2.5 text-xs"
                >
                  <FileText className="h-3.5 w-3.5" style={{ color: 'var(--accent-purple-light)' }} />
                  <span>Resumes</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right: Send Direct Message Form Card */}
          <form onSubmit={handleSubmit} className="studio-card p-6 sm:p-8">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-white">Send Direct Message</h3>
                <p className="mt-1 font-mono text-xs" style={{ color: 'var(--accent-lime)' }}>
                  Opens your mail client addressed to {PROFILE.email}
                </p>
              </div>
              <span
                className="mt-1 h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: 'var(--accent-lime)',
                  boxShadow: '0 0 12px rgba(124,255,107,0.75)',
                }}
                aria-hidden="true"
              />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span
                  className="font-mono text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Your Name *
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Vance"
                  className="studio-input h-11 px-4 text-sm"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span
                  className="font-mono text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Your Email *
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="studio-input h-11 px-4 text-sm"
                />
              </label>
            </div>

            <label className="mt-4 flex flex-col gap-1.5">
              <span
                className="font-mono text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                Message *
              </span>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Hello Chinmoy, I saw your portfolio and wanted to discuss..."
                className="studio-input resize-none px-4 py-3 text-sm"
              />
            </label>

            <button
              type="submit"
              className="pill-btn pill-btn-lime studio-focus mt-5 w-full py-3.5 text-sm"
            >
              <Send className="h-4 w-4" strokeWidth={2.2} />
              <span>{sentNotice ? 'Opening Mail Client...' : 'Send Direct Message to Chinmoy'}</span>
            </button>
          </form>
        </div>

        {/* Bottom Copyright + Back to Top */}
        <div
          className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t pt-6 font-mono text-xs"
          style={{
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          <span>
            © 2027 {PROFILE.name} · {PROFILE.role} · All rights reserved.
          </span>

          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="pill-btn pill-btn-dark studio-focus px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider"
          >
            <span>Back to Top</span>
            <ArrowUp className="h-3.5 w-3.5" style={{ color: 'var(--accent-lime)' }} />
          </a>
        </div>
      </div>
    </footer>
  );
}
