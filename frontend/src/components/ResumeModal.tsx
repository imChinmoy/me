import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { useEffect } from 'react';
import { RESUMES, type ResumeDocument } from '../data/profile';
import { GlideTabs, ProgressButton } from './ui/TactileUI';

interface ResumeModalProps {
  activeResumeId: ResumeDocument['id'] | null;
  onSelectResume: (id: ResumeDocument['id']) => void;
  onClose: () => void;
}

export function ResumeModal({
  activeResumeId,
  onSelectResume,
  onClose,
}: ResumeModalProps) {
  useEffect(() => {
    if (!activeResumeId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeResumeId, onClose]);

  if (!activeResumeId) return null;

  const active = RESUMES.find((r) => r.id === activeResumeId) ?? RESUMES[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 backdrop-blur-md sm:p-6"
      style={{ backgroundColor: 'rgba(7, 11, 19, 0.82)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={onClose}
    >
      <div
        className="studio-modal origin-modal-enter flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden"
        style={{ transformOrigin: 'top right' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4"
          style={{
            backgroundColor: '#131823',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--accent-lime)',
                color: '#070B13',
              }}
            >
              <FileText className="h-4.5 w-4.5" strokeWidth={2.2} />
            </span>
            <div className="min-w-0">
              <h2 id="resume-modal-title" className="truncate text-sm font-bold text-white sm:text-base">
                {active.title}
              </h2>
              <p className="truncate font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                {active.filename}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ProgressButton
              label="Download"
              busyLabel="Preparing..."
              doneLabel="Saved"
              durationMs={620}
              icon={<Download className="h-3.5 w-3.5" strokeWidth={2.2} />}
              className="pill-btn pill-btn-lime studio-focus px-4 py-2 font-mono text-xs"
              onAction={() => {
                const a = document.createElement('a');
                a.href = active.url;
                a.download = active.filename;
                document.body.appendChild(a);
                a.click();
                a.remove();
              }}
            />

            <a
              href={active.url}
              target="_blank"
              rel="noreferrer"
              className="pill-btn pill-btn-dark studio-focus px-4 py-2 font-mono text-xs"
            >
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} />
              <span className="hidden sm:inline">Open tab</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume viewer"
              className="pill-btn pill-btn-dark studio-focus h-9 w-9 p-0"
            >
              <X className="h-4 w-4" strokeWidth={2.2} />
            </button>
          </div>
        </div>

        {/* Resume switcher tabs */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <GlideTabs<ResumeDocument['id']>
            size="sm"
            value={active.id}
            onChange={onSelectResume}
            ariaLabel="Resume version"
            items={RESUMES.map((doc) => ({ id: doc.id, label: doc.shortLabel }))}
          />
          <span
            className="hidden font-mono text-xs md:inline"
            style={{ color: 'var(--text-muted)' }}
          >
            {active.subtitle}
          </span>
        </div>

        {/* Embedded PDF Preview */}
        <div className="flex-1 bg-[#181B20]">
          <iframe
            key={active.url}
            src={`${active.url}#navpanes=0&view=FitH`}
            title={active.title}
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
