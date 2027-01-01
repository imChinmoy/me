import {
  ArrowUpRight,
  Briefcase,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Layers,
  LayoutGrid,
  MessageSquare,
} from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { EXPERIENCE, PROFILE, PROJECTS, type ProjectRecord } from '../data/profile';
import {
  DURATION,
  EASE,
  Flip,
  MEDIA,
  ScrollTrigger,
  createMotionMatchMedia,
  gsap,
  prefersReducedMotion,
  staggerIn,
  useGSAP,
} from '../lib/motion';
import { ProjectThumbnail } from './ProjectThumbnail';

interface OverviewSectionsProps {
  onAskAbout: (prompt: string) => void;
}

interface ProjectCardProps {
  project: ProjectRecord;
  isExpanded: boolean;
  onToggleExpand: (id: ProjectRecord['id']) => void;
  onAskAbout: (prompt: string) => void;
}

function ProjectCard({
  project,
  isExpanded,
  onToggleExpand,
  onAskAbout,
}: ProjectCardProps) {
  const detailsWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = detailsWrapRef.current;
    if (!wrap) return;
    const bullets = wrap.querySelectorAll('[data-detail-item]');
    if (!bullets.length) return;
    const reduced = prefersReducedMotion();

    if (isExpanded) {
      gsap.fromTo(
        bullets,
        { opacity: 0, y: reduced ? 0 : 8 },
        {
          opacity: 1,
          y: 0,
          duration: reduced ? DURATION.fast : 0.28,
          stagger: reduced ? 0 : 0.04,
          delay: reduced ? 0 : 0.14,
          ease: EASE.out,
          overwrite: 'auto',
          clearProps: 'transform,opacity',
        }
      );
    }
  }, [isExpanded]);

  return (
    <article
      data-flip-id={`project-${project.id}`}
      data-project-card
      className={`studio-card studio-card-hover group/thumb flex w-[84vw] max-w-[350px] shrink-0 snap-center flex-col overflow-hidden md:w-auto md:max-w-none md:shrink ${
        isExpanded ? 'md:col-span-2' : ''
      }`}
    >
      <button
        type="button"
        onClick={() => onToggleExpand(project.id)}
        className="studio-focus block w-full cursor-pointer text-left"
        aria-expanded={isExpanded}
        aria-label={`${isExpanded ? 'Collapse' : 'Expand'} architecture details for ${project.name}`}
      >
        <ProjectThumbnail projectId={project.id} />
      </button>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div>
            <button
              type="button"
              onClick={() => onToggleExpand(project.id)}
              className="studio-focus inline-flex cursor-pointer items-center gap-2 rounded-sm text-left"
              aria-expanded={isExpanded}
            >
              <h3 className="text-xl font-extrabold tracking-tight text-white">
                {project.name}
              </h3>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 transition-transform group-hover/thumb:translate-x-0.5 group-hover/thumb:-translate-y-0.5"
                strokeWidth={2.2}
                style={{ color: 'var(--accent-lime)' }}
                aria-hidden="true"
              />
            </button>
            <p
              className="mt-0.5 font-mono text-xs font-medium"
              style={{ color: 'var(--text-muted)' }}
            >
              {project.tag}
            </p>
          </div>

          <span
            className="rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums"
            style={{
              backgroundColor: 'rgba(124, 255, 107, 0.08)',
              borderColor: 'rgba(124, 255, 107, 0.3)',
              color: 'var(--accent-lime)',
            }}
          >
            {project.metric}
          </span>
        </div>

        <p
          className="mt-3 text-[14px] leading-relaxed"
          style={{ color: 'var(--text-secondary)' }}
        >
          {project.oneLiner}
        </p>

        {isExpanded && (
          <div ref={detailsWrapRef} className="mt-4 overflow-hidden">
            <ul
              className="studio-panel flex flex-col gap-2.5 p-4 text-[13.5px] leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              {project.details.map((detail, idx) => (
                <li key={idx} data-detail-item className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: 'var(--accent-lime)' }}
                    aria-hidden="true"
                  />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <span key={tech} className="studio-tag">
              {tech}
            </span>
          ))}
        </div>

        <div
          className="mt-auto flex flex-wrap items-center gap-2.5 border-t pt-4"
          style={{
            marginTop: '1.15rem',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="pill-btn pill-btn-lime studio-focus flex-1 px-4 py-2.5 text-[13px]"
            aria-label={`View ${project.name} source code on GitHub`}
          >
            <span>Inspect Repo</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
          </a>

          <button
            type="button"
            onClick={() => onAskAbout(project.prompt)}
            className="pill-btn pill-btn-dark studio-focus flex-1 px-4 py-2.5 text-[13px]"
            aria-label={`Ask AskMyBot about ${project.name}`}
          >
            <MessageSquare className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            <span>Ask Bot</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleExpand(project.id)}
            aria-label={isExpanded ? `Collapse ${project.name}` : `Expand ${project.name} details`}
            aria-expanded={isExpanded}
            className="pill-btn pill-btn-dark studio-focus h-9 w-9 p-0"
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" strokeWidth={2.2} />
            ) : (
              <ChevronDown className="h-4 w-4" strokeWidth={2.2} />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export function OverviewSections({ onAskAbout }: OverviewSectionsProps) {
  const [expandedId, setExpandedId] = useState<ProjectRecord['id'] | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'mini'>('grid');
  const [mobileSlide, setMobileSlide] = useState(0);
  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const handleSetViewMode = (next: 'grid' | 'mini') => {
    if (next === viewMode) return;
    if (next === 'mini') setExpandedId(null);
    setViewMode(next);
  };

  useEffect(() => {
    const id = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => window.cancelAnimationFrame(id);
  }, [viewMode]);

  const handleOpenFromMini = (id: ProjectRecord['id']) => {
    setViewMode('grid');
    setExpandedId(id);
    window.setTimeout(() => {
      document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleToggleExpand = (id: ProjectRecord['id']) => {
    const grid = gridRef.current;
    if (grid && !prefersReducedMotion()) {
      const cards = grid.querySelectorAll<HTMLElement>('[data-flip-id]');
      gsap.killTweensOf(cards);
      gsap.set(cards, { x: 0, y: 0, rotationX: 0, rotationY: 0, scale: 1 });
      flipStateRef.current = Flip.getState(cards, { props: 'borderRadius' });
      grid.dataset.prevHeight = String(grid.getBoundingClientRect().height);
    }
    setExpandedId((prev) => (prev === id ? null : id));
  };

  useLayoutEffect(() => {
    const state = flipStateRef.current;
    const grid = gridRef.current;
    if (!state || !grid) return;
    flipStateRef.current = null;

    const prevH = Number(grid.dataset.prevHeight || 0);
    const nextH = grid.getBoundingClientRect().height;
    delete grid.dataset.prevHeight;

    if (prevH > 0 && nextH > 0 && Math.abs(nextH - prevH) > 1) {
      gsap.fromTo(
        grid,
        { height: prevH },
        {
          height: nextH,
          duration: 0.44,
          ease: EASE.inOut,
          overwrite: 'auto',
          onComplete: () => {
            gsap.set(grid, { clearProps: 'height' });
          },
        }
      );
    }

    Flip.from(state, {
      duration: 0.44,
      ease: EASE.inOut,
      absolute: true,
      scale: false,
      nested: true,
      prune: true,
      zIndex: 10,
      onComplete: () => {
        if (gridRef.current) {
          gsap.set(gridRef.current.querySelectorAll('[data-flip-id]'), {
            clearProps: 'position,left,top,width,height,zIndex,transform',
          });
        }
      },
    });
  }, [expandedId]);

  useEffect(() => {
    if (!expandedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleToggleExpand(expandedId);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expandedId]);

  useGSAP(
    () => {
      const mm = createMotionMatchMedia();
      mm.add(MEDIA.motionOk, () => {
        staggerIn('[data-exp-row]', {
          y: 20,
          stagger: 0.1,
          duration: DURATION.base,
          trigger: '#experience',
          start: 'top 86%',
        });
      });
      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="flex flex-col gap-20">
      {/* FEATURED PROJECTS */}
      <section id="projects" className="scroll-mt-24" aria-labelledby="projects-heading">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p
              className="font-mono text-xs font-semibold uppercase tracking-[0.14em]"
              style={{ color: 'var(--accent-lime)' }}
            >
              Featured Missions · 04
            </p>
            <h2
              id="projects-heading"
              className="font-marker marker-glow mt-1 text-3xl tracking-tight text-white sm:text-4xl"
            >
              {PROFILE.headline}
            </h2>
            <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
              {PROFILE.subline}
            </p>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
              {viewMode === 'grid' ? 'Click any banner to expand' : 'Storyboard view'}
            </span>
            <div
              className="inline-flex items-center gap-1 rounded-full border p-1"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
              }}
              role="group"
              aria-label="Project card layout"
            >
              <button
                type="button"
                onClick={() => handleSetViewMode('grid')}
                aria-pressed={viewMode === 'grid'}
                className="pill-btn studio-focus px-3.5 py-1.5 font-mono text-xs"
                style={{
                  backgroundColor: viewMode === 'grid' ? 'var(--accent-lime)' : 'transparent',
                  color: viewMode === 'grid' ? '#070B13' : 'var(--text-secondary)',
                }}
              >
                <LayoutGrid className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => handleSetViewMode('mini')}
                aria-pressed={viewMode === 'mini'}
                className="pill-btn studio-focus px-3.5 py-1.5 font-mono text-xs"
                style={{
                  backgroundColor: viewMode === 'mini' ? 'var(--accent-lime)' : 'transparent',
                  color: viewMode === 'mini' ? '#070B13' : 'var(--text-secondary)',
                }}
              >
                <Layers className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>Compact</span>
              </button>
            </div>
          </div>

          <span className="font-mono text-xs md:hidden" style={{ color: 'var(--text-muted)' }}>
            Swipe cards →
          </span>
        </div>

        {viewMode === 'grid' ? (
          <>
            <div
              ref={gridRef}
              onScroll={(e) => {
                if (window.innerWidth >= 768) return;
                const el = e.currentTarget;
                const approxCard = Math.min(window.innerWidth * 0.84, 350) + 16;
                const idx = Math.max(
                  0,
                  Math.min(PROJECTS.length - 1, Math.round(el.scrollLeft / approxCard))
                );
                setMobileSlide(idx);
              }}
              className="no-scrollbar relative -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 pt-1 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0 md:pt-0"
            >
              {PROJECTS.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  isExpanded={expandedId === project.id}
                  onToggleExpand={handleToggleExpand}
                  onAskAbout={onAskAbout}
                />
              ))}
            </div>

            <div className="mt-3 flex items-center justify-center gap-2 md:hidden" aria-hidden="true">
              {PROJECTS.map((project, idx) => (
                <span
                  key={project.id}
                  className="h-1.5 rounded-full transition-all duration-200"
                  style={{
                    width: mobileSlide === idx ? '26px' : '8px',
                    backgroundColor:
                      mobileSlide === idx ? 'var(--accent-lime)' : 'rgba(255,255,255,0.18)',
                  }}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PROJECTS.map((project, idx) => (
              <article
                key={project.id}
                className="studio-card studio-card-hover msg-enter group/thumb flex flex-col overflow-hidden"
                style={{ animationDelay: `${idx * 40}ms` }}
              >
                <button
                  type="button"
                  onClick={() => handleOpenFromMini(project.id)}
                  className="studio-focus block w-full cursor-pointer text-left"
                >
                  <ProjectThumbnail projectId={project.id} />
                </button>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-white">{project.name}</h3>
                    <span className="font-mono text-[11px]" style={{ color: 'var(--accent-lime)' }}>
                      {project.language}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {project.tag}
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <button
                      type="button"
                      onClick={() => handleOpenFromMini(project.id)}
                      className="studio-focus cursor-pointer font-mono text-xs font-semibold hover:underline"
                      style={{ color: 'var(--accent-lime)' }}
                    >
                      Expand ↗
                    </button>
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="studio-focus font-mono text-xs hover:text-white"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Repo
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* EXPERIENCE TIMELINE */}
      <section id="experience" className="scroll-mt-24" aria-labelledby="experience-heading">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p
              className="font-mono text-xs font-semibold uppercase tracking-[0.14em]"
              style={{ color: 'var(--accent-cyan)' }}
            >
              Quest Log
            </p>
            <h2
              id="experience-heading"
              className="font-marker marker-glow mt-1 flex items-center gap-3 text-3xl tracking-tight text-white sm:text-4xl"
            >
              <Briefcase className="h-7 w-7" style={{ color: 'var(--accent-lime)' }} />
              <span>Experience</span>
            </h2>
          </div>
          <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
            Production &amp; lab engineering
          </span>
        </div>

        <ol className="relative flex flex-col gap-5">
          <span
            className="absolute bottom-6 left-[15px] top-6 hidden w-[2px] sm:block"
            style={{
              background:
                'linear-gradient(to bottom, var(--accent-lime), var(--accent-purple), transparent)',
              opacity: 0.45,
            }}
            aria-hidden="true"
          />

          {EXPERIENCE.map((exp, idx) => (
            <li
              key={exp.id}
              data-exp-row
              className="studio-card studio-card-hover relative p-5 sm:ml-10 sm:p-6"
            >
              <span
                className="absolute -left-[32px] top-7 hidden h-4 w-4 rounded-full border-2 sm:block"
                style={{
                  backgroundColor: idx === 0 ? 'var(--accent-lime)' : 'var(--bg-surface-2)',
                  borderColor: idx === 0 ? '#070B13' : 'var(--accent-purple-light)',
                  boxShadow: idx === 0 ? '0 0 14px rgba(124,255,107,0.75)' : 'none',
                }}
                aria-hidden="true"
              />

              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-lg font-extrabold text-white">{exp.role}</h3>
                    <span
                      className="rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium"
                      style={{
                        borderColor: 'rgba(139, 92, 246, 0.35)',
                        backgroundColor: 'rgba(124, 58, 237, 0.12)',
                        color: '#DDD6FE',
                      }}
                    >
                      {exp.company}
                    </span>
                  </div>

                  <p
                    className="mt-2.5 text-[14.5px] leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {exp.achievement}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {exp.stack.map((tech) => (
                      <span key={tech} className="studio-tag">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                  <span
                    className="font-mono text-xs font-semibold tabular-nums"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {exp.period}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAskAbout(exp.prompt)}
                    className="studio-chip studio-chip-interactive studio-focus"
                  >
                    <span>Ask Details</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
