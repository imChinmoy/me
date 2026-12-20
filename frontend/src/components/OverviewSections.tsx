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
  const cardRef = useRef<HTMLElement | null>(null);
  const dotRef = useRef<HTMLSpanElement | null>(null);
  const arrowRef = useRef<SVGSVGElement | null>(null);
  const detailsWrapRef = useRef<HTMLDivElement | null>(null);

  // Interruptible 60fps hover / subtle 3D tilt (desktop only) + mobile tap press
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const reduced = prefersReducedMotion();
    const isDesktopPointer = window.matchMedia(MEDIA.desktop).matches;

    if (reduced) return;

    if (!isDesktopPointer) {
      const onDown = () => {
        gsap.to(el, { scale: 0.985, x: 2, y: 2, duration: 0.09, ease: EASE.press, overwrite: 'auto' });
      };
      const onUp = () => {
        gsap.to(el, { scale: 1, x: 0, y: 0, duration: DURATION.fast, ease: EASE.out, overwrite: 'auto' });
      };
      el.addEventListener('pointerdown', onDown);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onUp);
      return () => {
        el.removeEventListener('pointerdown', onDown);
        el.removeEventListener('pointerup', onUp);
        el.removeEventListener('pointercancel', onUp);
        gsap.killTweensOf(el);
      };
    }

    // Keep expanded card flat and grounded for comfortable reading
    if (isExpanded) {
      gsap.to(el, {
        x: 0,
        y: 0,
        rotationX: 0,
        rotationY: 0,
        duration: DURATION.fast,
        ease: EASE.out,
        overwrite: 'auto',
      });
      el.style.boxShadow = '';
      return;
    }

    gsap.set(el, { transformPerspective: 920 });
    const xTo = gsap.quickTo(el, 'x', { duration: 0.24, ease: EASE.out });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.24, ease: EASE.out });
    const rXTo = gsap.quickTo(el, 'rotationX', { duration: 0.28, ease: EASE.out });
    const rYTo = gsap.quickTo(el, 'rotationY', { duration: 0.28, ease: EASE.out });

    const arrowEl = arrowRef.current;
    const dotEl = dotRef.current;

    const onEnter = () => {
      xTo(-4);
      yTo(-4);
      el.style.boxShadow = 'var(--shadow-lg)';
      if (arrowEl) {
        gsap.to(arrowEl, {
          x: 3,
          y: -3,
          duration: DURATION.fast,
          ease: EASE.out,
          overwrite: 'auto',
        });
      }
      if (dotEl) {
        gsap.fromTo(
          dotEl,
          { scale: 1 },
          {
            scale: 1.5,
            duration: 0.16,
            yoyo: true,
            repeat: 1,
            ease: EASE.snappy,
            overwrite: 'auto',
          }
        );
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      rYTo(px * 9);
      rXTo(-py * 9);
    };

    const onLeave = () => {
      xTo(0);
      yTo(0);
      rXTo(0);
      rYTo(0);
      el.style.boxShadow = '';
      if (arrowEl) {
        gsap.to(arrowEl, {
          x: 0,
          y: 0,
          duration: DURATION.fast,
          ease: EASE.out,
          overwrite: 'auto',
        });
      }
    };

    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);

    return () => {
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.style.boxShadow = '';
      gsap.killTweensOf([el, arrowEl, dotEl].filter(Boolean));
    };
  }, [isExpanded]);

  // Smooth staggered reveal of inner detail bullets when expanded
  useEffect(() => {
    const wrap = detailsWrapRef.current;
    if (!wrap) return;
    const bullets = wrap.querySelectorAll('[data-detail-item]');
    if (!bullets.length) return;
    const reduced = prefersReducedMotion();

    if (isExpanded) {
      gsap.fromTo(
        bullets,
        { opacity: 0, y: reduced ? 0 : 10 },
        {
          opacity: 1,
          y: 0,
          duration: reduced ? DURATION.fast : 0.32,
          stagger: reduced ? 0 : 0.045,
          delay: reduced ? 0 : 0.16,
          ease: EASE.out,
          overwrite: 'auto',
          clearProps: 'transform,opacity',
        }
      );
    }
  }, [isExpanded]);

  return (
    <article
      ref={cardRef}
      data-flip-id={`project-${project.id}`}
      data-project-card
      className={`brutal-card-hero flex w-[84vw] max-w-[340px] shrink-0 snap-center flex-col overflow-hidden md:w-auto md:max-w-none md:shrink ${
        isExpanded ? 'md:col-span-2' : ''
      }`}
      style={{ willChange: 'transform' }}
    >
      <button
        type="button"
        onClick={() => onToggleExpand(project.id)}
        className="brutal-focus block w-full cursor-pointer text-left"
        aria-expanded={isExpanded}
        aria-label={`${isExpanded ? 'Collapse' : 'Expand'} architecture details for ${project.name}`}
      >
        <ProjectThumbnail projectId={project.id} />
      </button>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {/* Title + Single Factual Metric */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <button
              type="button"
              onClick={() => onToggleExpand(project.id)}
              className="brutal-focus group inline-flex cursor-pointer items-center gap-2 rounded-sm text-left"
              aria-expanded={isExpanded}
            >
              <span
                ref={dotRef}
                className="h-2.5 w-2.5 shrink-0 rounded-full border"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  borderColor: 'var(--border-ink)',
                }}
                aria-hidden="true"
              />
              <h3
                className="text-lg font-bold tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                {project.name}
              </h3>
              <ArrowUpRight
                ref={arrowRef}
                className="h-4 w-4 shrink-0"
                strokeWidth={2.2}
                style={{ color: 'var(--text-muted)' }}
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
            className="rounded-full border-[1.5px] px-2.5 py-1 font-mono text-xs font-semibold tabular-nums"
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

        {/* Expanded architecture bullets — measured cleanly by Flip for exact height glide */}
        {isExpanded && (
          <div ref={detailsWrapRef} className="mt-3.5 overflow-hidden">
            <ul
              className="flex flex-col gap-2 rounded-[5px] border-2 p-3.5 text-[13px] leading-relaxed"
              style={{
                backgroundColor: 'var(--bg-inset)',
                borderColor: 'var(--border-ink)',
                color: 'var(--text-secondary)',
              }}
            >
              {project.details.map((detail, idx) => (
                <li key={idx} data-detail-item className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-[1px]"
                    style={{ backgroundColor: 'var(--accent-primary)' }}
                    aria-hidden="true"
                  />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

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
          className="mt-auto flex flex-wrap items-center gap-2 border-t pt-4"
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

          <button
            type="button"
            onClick={() => onToggleExpand(project.id)}
            aria-label={isExpanded ? `Collapse ${project.name}` : `Expand ${project.name} details`}
            aria-expanded={isExpanded}
            className="brutal-btn brutal-btn-neutral brutal-focus px-2.5 py-2.5 text-xs"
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
    if (next === 'mini') {
      setExpandedId(null);
    }
    setViewMode(next);
  };

  // Refresh ScrollTrigger positions immediately whenever Grid <-> Mini changes page height
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(id);
  }, [viewMode]);

  // Creative opening deal animation: cards start fanned as a tight stacked deck, then smoothly deal into the 2x2 grid
  useGSAP(
    () => {
      if (viewMode !== 'grid' || !gridRef.current) return;
      // Skip deck deal when jumping directly from Mini stack into an expanded card
      if (expandedId !== null) return;
      const grid = gridRef.current;
      const cards = gsap.utils.toArray<HTMLElement>(grid.querySelectorAll('[data-project-card]'));
      if (!cards.length) return;

      if (prefersReducedMotion()) {
        gsap.from(cards, {
          opacity: 0,
          duration: DURATION.fast,
          stagger: 0.04,
          clearProps: 'opacity',
        });
        return;
      }

      // On mobile horizontal swipe carousel, run a crisp staggered pop-in instead of 2D right-stack math
      if (window.innerWidth < 768) {
        gsap.from(cards, {
          opacity: 0,
          y: 26,
          scale: 0.94,
          duration: 0.48,
          stagger: 0.08,
          ease: EASE.out,
          clearProps: 'transform,opacity',
        });
        return;
      }

      const gridRect = grid.getBoundingClientRect();
      // Anchor the initial mini-card stack cleanly on the right side (matching the Mini view corner)
      const deckX = gridRect.right - 145;
      const deckY = gridRect.top + 68;

      const miniRotations = [3.5, 1.2, -1.2, -3.5];
      const miniOffsetX = [0, -4, -8, -12];
      const miniOffsetY = [0, 14, 28, 42];
      const miniScales = [0.56, 0.54, 0.52, 0.5];

      // Frame 0: place every card as a mini stacked card on the right side (zero flash, zero CLS)
      cards.forEach((card, i) => {
        const rect = card.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        gsap.set(card, {
          x: deckX - cx + (miniOffsetX[i] ?? 0),
          y: deckY - cy + (miniOffsetY[i] ?? 0),
          rotation: miniRotations[i] ?? 0,
          scale: miniScales[i] ?? 0.52,
          zIndex: 14 - i,
          transformOrigin: '50% 50%',
        });
      });

      // Expand & glide cleanly from the right-side mini stack into their 2x2 grid slots
      gsap.to(cards, {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 1,
        duration: 0.82,
        delay: 0.2,
        ease: 'power3.inOut',
        stagger: {
          each: 0.08,
          from: 'start',
        },
        overwrite: 'auto',
        clearProps: 'transform,zIndex,transformOrigin',
      });
    },
    { scope: gridRef, dependencies: [viewMode], revertOnUpdate: true }
  );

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
      // Zero out any live hover tilt/translate BEFORE measuring so Flip computes a clean flat morph
      gsap.killTweensOf(cards);
      gsap.set(cards, { x: 0, y: 0, rotationX: 0, rotationY: 0, scale: 1 });
      flipStateRef.current = Flip.getState(cards, { props: 'borderRadius' });
      // Store current grid height so Experience below glides smoothly instead of jumping
      grid.dataset.prevHeight = String(grid.getBoundingClientRect().height);
    }
    setExpandedId((prev) => (prev === id ? null : id));
  };

  // Smooth GSAP Flip morph without text/SVG stretch distortion (`scale: false`, `absolute: true`)
  useLayoutEffect(() => {
    const state = flipStateRef.current;
    const grid = gridRef.current;
    if (!state || !grid) return;
    flipStateRef.current = null;

    const prevH = Number(grid.dataset.prevHeight || 0);
    const nextH = grid.getBoundingClientRect().height;
    delete grid.dataset.prevHeight;

    // Smoothly transition grid container height so sections below never snap
    if (prevH > 0 && nextH > 0 && Math.abs(nextH - prevH) > 1) {
      gsap.fromTo(
        grid,
        { height: prevH },
        {
          height: nextH,
          duration: 0.48,
          ease: EASE.inOut,
          overwrite: 'auto',
          onComplete: () => {
            gsap.set(grid, { clearProps: 'height' });
          },
        }
      );
    }

    Flip.from(state, {
      duration: 0.48,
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

  // Escape collapses expanded project card
  useEffect(() => {
    if (!expandedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleToggleExpand(expandedId);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expandedId]);

  // ScrollTrigger reveals for Experience timeline items
  useGSAP(
    () => {
      const mm = createMotionMatchMedia();
      mm.add(MEDIA.motionOk, () => {
        staggerIn('[data-exp-row]', {
          y: 24,
          stagger: 0.1,
          duration: DURATION.base,
          trigger: '#experience',
          start: 'top 85%',
        });
      });
      mm.add(MEDIA.reduced, () => {
        staggerIn('[data-exp-row]', {
          reduced: true,
          trigger: '#experience',
          start: 'top 90%',
        });
      });
      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="flex flex-col gap-7">
      {/* HERO: Selected Projects */}
      <section id="projects" className="scroll-mt-20" aria-labelledby="projects-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="overflow-hidden">
              <h2
                id="projects-heading"
                data-intro="heading-line"
                className="text-2xl font-bold tracking-tight sm:text-[28px]"
                style={{ color: 'var(--text-primary)' }}
              >
                {PROFILE.headline}
              </h2>
            </div>
            <div className="overflow-hidden">
              <p
                data-intro="heading-line"
                className="mt-1 text-sm"
                style={{ color: 'var(--text-secondary)' }}
              >
                {PROFILE.subline}
              </p>
            </div>
          </div>
          <div className="hidden items-center gap-2.5 md:flex">
            <span className="font-mono text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              {viewMode === 'grid' ? 'Click card to expand' : 'Mini 2×2'}
            </span>
            <div
              className="inline-flex items-center gap-1 rounded-full border-2 p-1"
              style={{
                backgroundColor: 'var(--bg-inset)',
                borderColor: 'var(--border-ink)',
              }}
              role="group"
              aria-label="Project card layout"
            >
              <button
                type="button"
                onClick={() => handleSetViewMode('grid')}
                aria-pressed={viewMode === 'grid'}
                aria-label="Grid view"
                className="brutal-focus inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: viewMode === 'grid' ? 'var(--accent-primary)' : 'transparent',
                  color: viewMode === 'grid' ? 'var(--accent-primary-ink)' : 'var(--text-secondary)',
                }}
              >
                <LayoutGrid className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => handleSetViewMode('mini')}
                aria-pressed={viewMode === 'mini'}
                aria-label="Mini corner stack view"
                className="brutal-focus inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: viewMode === 'mini' ? 'var(--accent-primary)' : 'transparent',
                  color: viewMode === 'mini' ? 'var(--accent-primary-ink)' : 'var(--text-secondary)',
                }}
              >
                <Layers className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Mini</span>
              </button>
            </div>
          </div>
          <span
            className="font-mono text-xs font-medium md:hidden"
            style={{ color: 'var(--text-muted)' }}
          >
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
                const approxCard = Math.min(window.innerWidth * 0.84, 340) + 16;
                const idx = Math.max(
                  0,
                  Math.min(PROJECTS.length - 1, Math.round(el.scrollLeft / approxCard))
                );
                setMobileSlide(idx);
              }}
              className="no-scrollbar relative -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 pt-1 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0 md:pt-0"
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

            {/* Dynamic pagination pills on mobile swipe carousel */}
            <div className="mt-2 flex items-center justify-center gap-2 md:hidden" aria-hidden="true">
              {PROJECTS.map((project, idx) => (
                <span
                  key={project.id}
                  className="h-2 rounded-full border-[1.5px] transition-all duration-200"
                  style={{
                    width: mobileSlide === idx ? '26px' : '8px',
                    backgroundColor:
                      mobileSlide === idx ? 'var(--accent-primary)' : 'var(--bg-inset)',
                    borderColor: 'var(--border-ink)',
                  }}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-stretch justify-between gap-4 md:flex-row md:items-start">
            {/* Useful recruiter snapshot in place of the old placeholder bar */}
            <div className="brutal-card-quiet flex flex-1 flex-col justify-between gap-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                  Engineering snapshot
                </h3>
                <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                  Full-Stack · Mobile
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div
                  className="rounded-[4px] border-[1.5px] px-3 py-2"
                  style={{
                    backgroundColor: 'var(--bg-inset)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="font-mono font-semibold" style={{ color: 'var(--text-muted)' }}>
                    Backend
                  </div>
                  <div className="mt-0.5 font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Node · TS · FastAPI
                  </div>
                </div>

                <div
                  className="rounded-[4px] border-[1.5px] px-3 py-2"
                  style={{
                    backgroundColor: 'var(--bg-inset)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="font-mono font-semibold" style={{ color: 'var(--text-muted)' }}>
                    Mobile
                  </div>
                  <div className="mt-0.5 font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Flutter · Kotlin · BLE
                  </div>
                </div>

                <div
                  className="rounded-[4px] border-[1.5px] px-3 py-2"
                  style={{
                    backgroundColor: 'var(--bg-inset)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="font-mono font-semibold" style={{ color: 'var(--text-muted)' }}>
                    Testing
                  </div>
                  <div className="mt-0.5 font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                    40 Vitest · 35 Unit · 17 Jest
                  </div>
                </div>

                <div
                  className="rounded-[4px] border-[1.5px] px-3 py-2"
                  style={{
                    backgroundColor: 'var(--bg-inset)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="font-mono font-semibold" style={{ color: 'var(--text-muted)' }}>
                    Production
                  </div>
                  <div className="mt-0.5 font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                    60+ APIs · 2 live apps
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() =>
                    onAskAbout('Compare Chinmoy’s Full-Stack/Backend and Mobile skill sets.')
                  }
                  className="brutal-chip brutal-chip-interactive brutal-focus"
                >
                  <span>Compare stacks via bot</span>
                  <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
                </button>
                <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                  AKGEC · ’28
                </span>
              </div>
            </div>

            {/* Right-side compact 2x2 mini card stack matching the full grid */}
            <div
              className="ml-auto grid w-full shrink-0 grid-cols-2 gap-2 md:w-[348px]"
              aria-label="Minimized project cards grid"
            >
              {PROJECTS.map((project, idx) => (
                <article
                  key={project.id}
                  className="brutal-card-quiet msg-enter flex flex-col justify-between overflow-hidden transition-transform hover:-translate-y-0.5"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    animationDelay: `${idx * 40}ms`,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handleOpenFromMini(project.id)}
                    className="brutal-focus flex flex-1 cursor-pointer flex-col p-2.5 text-left"
                    aria-label={`Open ${project.name} details`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <span
                          className="h-2 w-2 shrink-0 rounded-[2px] border"
                          style={{
                            backgroundColor: 'var(--accent-primary)',
                            borderColor: 'var(--border-ink)',
                          }}
                          aria-hidden="true"
                        />
                        <span
                          className="truncate text-[13px] font-bold leading-tight"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {project.name}
                        </span>
                      </span>
                      <ArrowUpRight
                        className="h-3 w-3 shrink-0"
                        strokeWidth={2}
                        style={{ color: 'var(--text-muted)' }}
                        aria-hidden="true"
                      />
                    </div>
                    <span
                      className="mt-1 truncate font-mono text-[11px]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {project.tag}
                    </span>
                    <span
                      className="mt-2 inline-flex self-start rounded-[3px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums"
                      style={{
                        backgroundColor: 'var(--bg-inset)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {project.metric.split(' · ')[0]}
                    </span>
                  </button>

                  <div
                    className="flex items-center justify-between border-t px-2.5 py-1.5"
                    style={{
                      backgroundColor: 'var(--bg-inset)',
                      borderColor: 'var(--border-divider)',
                    }}
                  >
                    <span className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {project.language}
                    </span>
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`View ${project.name} on GitHub`}
                      className="brutal-focus inline-flex items-center gap-1 rounded-sm font-mono text-[10px] font-semibold hover:underline"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <span>Repo</span>
                      <ExternalLink className="h-2.5 w-2.5" strokeWidth={2.2} />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Experience Timeline Strip */}
      <section
        id="experience"
        className="brutal-card scroll-mt-20 p-5"
        aria-labelledby="experience-heading"
      >
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b pb-3"
          style={{ borderColor: 'var(--border-divider)' }}
        >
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
          <span
            className="absolute bottom-3 left-[7px] top-3 w-[2px]"
            style={{ backgroundColor: 'var(--border-subtle)' }}
            aria-hidden="true"
          />

          {EXPERIENCE.map((exp, idx) => (
            <li
              key={exp.id}
              data-exp-row
              className="relative flex flex-col gap-2 pl-7 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
            >
              <span
                className="absolute left-0 top-1.5 h-4 w-4 rounded-full border-2"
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
