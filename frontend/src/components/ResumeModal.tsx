import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { useEffect } from 'react';
import { RESUMES, type ResumeDocument } from '../data/profile';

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
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      style={{ backgroundColor: 'rgba(13, 17, 23, 0.72)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={onClose}
    >
      <div
        className="brutal-modal flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header (Secondary Lime accent matching strict palette) */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] px-4 py-3 sm:px-5"
          style={{
            backgroundColor: 'var(--accent-secondary)',
            color: 'var(--accent-secondary-ink)',
            borderColor: 'var(--border-ink)',
          }}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <FileText className="h-4.5 w-4.5 shrink-0" strokeWidth={2.2} />
            <div className="min-w-0">
              <h2 id="resume-modal-title" className="truncate text-sm font-bold sm:text-base">
                {active.title}
              </h2>
              <p className="truncate font-mono text-xs opacity-85">
                {active.filename}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={active.url}
              download={active.filename}
              className="brutal-focus inline-flex items-center gap-1.5 rounded-[4px] border-2 px-3 py-1.5 font-mono text-xs font-semibold"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-ink)',
              }}
            >
              <Download className="h-3.5 w-3.5" strokeWidth={2} />
              <span className="hidden sm:inline">Download</span>
            </a>

            <a
              href={active.url}
              target="_blank"
              rel="noreferrer"
              className="brutal-focus inline-flex items-center gap-1.5 rounded-[4px] border-2 px-3 py-1.5 font-mono text-xs font-semibold"
              style={{
                backgroundColor: 'var(--text-primary)',
                color: 'var(--bg-surface)',
                borderColor: 'var(--border-ink)',
              }}
            >
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} />
              <span className="hidden sm:inline">Open tab</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume viewer"
              className="brutal-focus inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] border-2"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-ink)',
              }}
            >
              <X className="h-4 w-4" strokeWidth={2.2} />
            </button>
          </div>
        </div>

        {/* Resume switcher tabs */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b-2 px-4 py-2.5 sm:px-5"
          style={{
            backgroundColor: 'var(--bg-inset)',
            borderColor: 'var(--border-ink)',
          }}
        >
          <div className="flex flex-wrap items-center gap-2">
            {RESUMES.map((doc) => {
              const selected = doc.id === active.id;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onSelectResume(doc.id)}
                  className="brutal-focus cursor-pointer rounded-[4px] border-2 px-3 py-1 font-mono text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: selected ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: selected ? 'var(--accent-primary-ink)' : 'var(--text-primary)',
                    borderColor: 'var(--border-ink)',
                  }}
                >
                  {doc.shortLabel}
                </button>
              );
            })}
          </div>
          <span className="hidden font-mono text-xs md:inline" style={{ color: 'var(--text-secondary)' }}>
            {active.subtitle}
          </span>
        </div>

        {/* Embedded PDF Preview */}
        <div className="flex-1 bg-[#2b2b2b]">
          <iframe
            key={active.url}
            src={`${active.url}#view=FitH`}
            title={active.title}
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
