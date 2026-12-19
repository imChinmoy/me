import { ArrowUpRight, Briefcase, ExternalLink, MessageSquare } from 'lucide-react';
import {
  EXPERIENCE,
  PROFILE,
  PROJECTS,
} from '../data/profile';
import { ProjectThumbnail } from './ProjectThumbnail';

interface OverviewSectionsProps {
  onAskAbout: (prompt: string) => void;
}

/**
 * Hero-first layout:
 * 1. Projects grid (large cards with architecture visual, concrete metric, stack chips, View + Ask actions)
 * 2. Experience timeline strip (dates + 1 clear achievement line per role)
 */
export function OverviewSections({ onAskAbout }: OverviewSectionsProps) {
  return (
    <div className="flex flex-col gap-7">
      {/* HERO: Selected Projects */}
      <section id="projects" className="scroll-mt-20" aria-labelledby="projects-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="projects-heading"
              className="text-2xl font-bold tracking-tight sm:text-[28px]"
              style={{ color: 'var(--text-primary)' }}
            >
              {PROFILE.headline}
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
              {PROFILE.subline}
            </p>
          </div>
          <span
            className="font-mono text-xs font-medium"
            style={{ color: 'var(--text-muted)' }}
          >
            04 flagship builds
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {PROJECTS.map((project) => (
            <article
              key={project.id}
              className="brutal-card-hero flex flex-col overflow-hidden"
            >
              <ProjectThumbnail projectId={project.id} />

              <div className="flex flex-1 flex-col p-4 sm:p-5">
                {/* Title + Single Factual Metric */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3
                      className="text-lg font-bold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {project.name}
                    </h3>
                    <p
                      className="mt-0.5 font-mono text-xs font-medium"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {project.tag}
                    </p>
                  </div>
                  <span
                    className="rounded-[4px] border-[1.5px] px-2 py-1 font-mono text-xs font-semibold tabular-nums"
                    style={{
                      backgroundColor: 'var(--bg-inset)',
                      borderColor: 'var(--border-ink)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {project.metric}
                  </span>
                </div>

                {/* One-line outcome */}
                <p
                  className="mt-3 text-[13.5px] leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {project.oneLiner}
                </p>

                {/* Tech stack row */}
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <span key={tech} className="brutal-tag">
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Actions pinned cleanly at card bottom */}
                <div
                  className="mt-auto flex items-center gap-2.5 border-t pt-4"
                  style={{
                    marginTop: '1rem',
                    borderColor: 'var(--border-divider)',
                  }}
                >
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="brutal-btn brutal-btn-primary brutal-focus flex-1 px-3 py-2.5 text-[13px]"
                    aria-label={`View ${project.name} source code on GitHub`}
                  >
                    <span>View</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
                  </a>

                  <button
                    type="button"
                    onClick={() => onAskAbout(project.prompt)}
                    className="brutal-btn brutal-btn-neutral brutal-focus flex-1 px-3 py-2.5 text-[13px]"
                    aria-label={`Ask AskMyBot about ${project.name}`}
                  >
                    <MessageSquare className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                    <span>Ask bot</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Experience Timeline Strip */}
      <section
        id="experience"
        className="brutal-card scroll-mt-20 p-5"
        aria-labelledby="experience-heading"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border-divider)' }}>
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 shrink-0" strokeWidth={2} />
            <h2
              id="experience-heading"
              className="text-base font-bold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              Experience
            </h2>
          </div>
          <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
            Production &amp; lab engineering
          </span>
        </div>

        <ol className="relative mt-4 flex flex-col gap-5">
          {/* Vertical timeline rail */}
          <span
            className="absolute bottom-3 left-[7px] top-3 w-[2px]"
            style={{ backgroundColor: 'var(--border-subtle)' }}
            aria-hidden="true"
          />

          {EXPERIENCE.map((exp, idx) => (
            <li key={exp.id} className="relative flex flex-col gap-2 pl-7 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              {/* Node marker */}
              <span
                className="absolute left-0 top-1.5 h-4 w-4 rounded-[3px] border-2"
                style={{
                  backgroundColor: idx === 0 ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  borderColor: 'var(--border-ink)',
                }}
                aria-hidden="true"
              />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <h3 className="text-[15px] font-bold" style={{ color: 'var(--text-primary)' }}>
                    {exp.role}
                  </h3>
                  <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                    · {exp.company}
                  </span>
                </div>
                <p
                  className="mt-1 text-[13.5px] leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {exp.achievement}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end sm:gap-2">
                <span
                  className="font-mono text-xs font-medium tabular-nums"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {exp.period}
                </span>
                <button
                  type="button"
                  onClick={() => onAskAbout(exp.prompt)}
                  className="brutal-chip brutal-chip-interactive brutal-focus"
                >
                  <span>Details</span>
                  <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
                </button>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
