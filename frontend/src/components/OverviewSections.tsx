import { ArrowUpRight, Briefcase, Code2, Sparkles } from 'lucide-react';
import {
  ABSTRACT_TOPICS,
  EXPERIENCE,
  PROFILE,
  PROJECTS,
} from '../data/profile';

interface OverviewSectionsProps {
  onAskAbout: (prompt: string) => void;
}

/**
 * Intentionally abstracted index of roles, projects, and topics.
 * Clicking any item queries AskMyBot instead of cluttering the page with full resume dumps.
 */
export function OverviewSections({ onAskAbout }: OverviewSectionsProps) {
  return (
    <section className="flex flex-col gap-3.5" aria-label="Profile overview index">
      {/* Slim Headline Card */}
      <div className="brutal-card-dark-pop px-5 py-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            className="text-xl font-bold tracking-tight sm:text-2xl"
            style={{ color: 'var(--text-primary)' }}
          >
            {PROFILE.headline}
          </h2>
          <span
            className="font-mono text-[11px]"
            style={{ color: 'var(--text-muted)' }}
          >
            click any pill to inspect via bot
          </span>
        </div>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          {PROFILE.subline}
        </p>

        {/* Compact Experience + Topic Triggers */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1 pr-1 font-mono text-[10px] font-semibold"
            style={{ color: 'var(--text-muted)' }}
          >
            <Briefcase className="h-3 w-3" strokeWidth={2} />
            Roles
          </span>
          {EXPERIENCE.map((exp) => (
            <button
              key={exp.id}
              type="button"
              onClick={() => onAskAbout(exp.prompt)}
              className="brutal-chip brutal-chip-interactive"
            >
              <span className="font-semibold">{exp.shortLabel}</span>
              <span className="hidden opacity-70 sm:inline">{exp.period}</span>
              <ArrowUpRight className="h-3 w-3 opacity-70" strokeWidth={2} />
            </button>
          ))}
        </div>

        {/* Compact 4-Project Abstract Index */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PROJECTS.map((proj) => (
            <button
              key={proj.id}
              type="button"
              onClick={() => onAskAbout(proj.prompt)}
              className="brutal-focus group flex cursor-pointer flex-col items-start rounded-[5px] border-2 px-3 py-2 text-left transition-transform hover:-translate-y-0.5"
              style={{
                backgroundColor: 'var(--bg-inset)',
                borderColor: 'var(--border-ink)',
                boxShadow: '2px 2px 0 0 var(--shadow-color)',
              }}
            >
              <div className="flex w-full items-center justify-between gap-1">
                <span
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-bold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <span
                    className="h-2 w-2 rounded-[2px] border"
                    style={{
                      backgroundColor: proj.languageColor,
                      borderColor: 'var(--border-ink)',
                    }}
                  />
                  {proj.name}
                </span>
                <ArrowUpRight
                  className="h-3 w-3 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={2}
                />
              </div>
              <span className="mt-1 font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                {proj.tag}
              </span>
            </button>
          ))}
        </div>

        {/* Subtle Topic Shortcut Row */}
        <div
          className="mt-3 flex flex-wrap items-center gap-2 border-t pt-2.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span
            className="inline-flex items-center gap-1 pr-1 font-mono text-[10px] font-semibold"
            style={{ color: 'var(--text-muted)' }}
          >
            <Code2 className="h-3 w-3" strokeWidth={2} />
            Deep dive
          </span>
          {ABSTRACT_TOPICS.map((topic) => (
            <button
              key={topic.label}
              type="button"
              onClick={() => onAskAbout(topic.prompt)}
              className="brutal-focus cursor-pointer rounded-[4px] border px-2 py-0.5 font-mono text-[11px] transition-colors hover:underline"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              {topic.label}
            </button>
          ))}
          <span
            className="ml-auto hidden items-center gap-1 font-mono text-[10px] md:inline-flex"
            style={{ color: 'var(--text-muted)' }}
          >
            <Sparkles className="h-3 w-3" strokeWidth={1.8} />
            Details abstracted into bot
          </span>
        </div>
      </div>
    </section>
  );
}
