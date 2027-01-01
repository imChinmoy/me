import { ExternalLink, MessageSquare, X } from 'lucide-react';
import { useEffect } from 'react';
import { type ProjectRecord } from '../data/profile';
import { ProjectThumbnail } from './ProjectThumbnail';
import { MagneticButton } from './ui/TactileUI';

interface ProjectDossierModalProps {
  project: ProjectRecord | null;
  onClose: () => void;
  onAskAbout: (prompt: string) => void;
}

export function ProjectDossierModal({
  project,
  onClose,
  onAskAbout,
}: ProjectDossierModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 backdrop-blur-md sm:p-6"
      style={{ backgroundColor: 'rgba(7, 11, 19, 0.84)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-title"
      onClick={onClose}
    >
      <div
        className="studio-modal origin-modal-enter flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden"
        style={{ transformOrigin: 'center center' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          <ProjectThumbnail projectId={project.id} />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project dossier"
            className="pill-btn studio-focus absolute right-4 top-4 h-9 w-9 p-0 backdrop-blur-md"
            style={{
              backgroundColor: 'rgba(10, 13, 20, 0.82)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#F4F7F5',
            }}
          >
            <X className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>

        <div className="custom-scroll flex flex-col gap-5 overflow-y-auto p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-semibold" style={{ color: 'var(--accent-lime)' }}>
                {project.tag} · {project.language}
              </p>
              <h2 id="dossier-title" className="font-marker mt-1 text-3xl text-white">
                {project.name}
              </h2>
            </div>

            <span
              className="rounded-full border px-3 py-1 font-mono text-xs font-semibold tabular-nums"
              style={{
                borderColor: 'rgba(124, 255, 107, 0.35)',
                backgroundColor: 'rgba(124, 255, 107, 0.1)',
                color: 'var(--accent-lime)',
              }}
            >
              {project.metric}
            </span>
          </div>

          <p className="text-[15px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {project.oneLiner}
          </p>

          <div className="studio-panel p-4 sm:p-5">
            <h3
              className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              Architecture Breakdown
            </h3>
            <ul className="flex flex-col gap-2.5 text-[13.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {project.details.map((d, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: 'var(--accent-lime)' }}
                    aria-hidden="true"
                  />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {project.stack.map((tech) => (
              <span key={tech} className="studio-tag">
                {tech}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t pt-4" style={{ borderColor: 'var(--border-subtle)' }}>
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="pill-btn pill-btn-lime studio-focus flex-1 px-5 py-3 text-sm"
            >
              <span>Inspect Repository</span>
              <ExternalLink className="h-4 w-4" strokeWidth={2.2} />
            </a>
            <MagneticButton
              type="button"
              onClick={() => {
                const prompt = project.prompt;
                onClose();
                onAskAbout(prompt);
              }}
              className="pill-btn pill-btn-dark studio-focus flex-1 px-5 py-3 text-sm"
            >
              <MessageSquare className="h-4 w-4" strokeWidth={2} />
              <span>Ask AskMyBot</span>
            </MagneticButton>
          </div>
        </div>
      </div>
    </div>
  );
}
