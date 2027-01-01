import { Check } from 'lucide-react';
import {
  type ButtonHTMLAttributes,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { gsap, MEDIA, prefersReducedMotion } from '../../lib/motion';

/* =====================================================================
   1. GlideTabs — Tab Pill Glide + Toggle Squash Behaviour
   ===================================================================== */

export interface GlideTabItem<T extends string> {
  id: T;
  label: string;
  icon?: ComponentType<{ className?: string; strokeWidth?: number }>;
  activeColor?: string;
  activeInk?: string;
}

export function GlideTabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  size = 'md',
  className = '',
  fullWidthOnMobile = false,
  stackLabels = false,
  role = 'tablist',
}: {
  items: ReadonlyArray<GlideTabItem<T>>;
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
  size?: 'sm' | 'md';
  className?: string;
  fullWidthOnMobile?: boolean;
  stackLabels?: boolean;
  role?: 'tablist' | 'navigation';
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLSpanElement | null>(null);
  const btnRefs = useRef<Map<T, HTMLButtonElement | null>>(new Map());
  const hasMountedRef = useRef(false);
  const prevValueRef = useRef<T>(value);

  const activeItem = items.find((i) => i.id === value) ?? items[0];
  const pillBg = activeItem?.activeColor ?? 'var(--accent-lime)';
  const pillInk = activeItem?.activeInk ?? '#070B13';
  const glowColor = pillBg.startsWith('#') ? `${pillBg}55` : 'rgba(124,255,107,0.38)';

  const movePill = useCallback(
    (instant: boolean) => {
      const track = trackRef.current;
      const pill = pillRef.current;
      const btn = btnRefs.current.get(value);
      if (!track || !pill || !btn) return;

      const trackRect = track.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      const targetLeft = btnRect.left - trackRect.left + track.scrollLeft;
      const targetWidth = btnRect.width;

      if (!instant && track.scrollWidth > track.clientWidth) {
        const desiredScroll = targetLeft - (track.clientWidth - targetWidth) / 2;
        track.scrollTo({ left: Math.max(0, desiredScroll), behavior: 'smooth' });
      }

      if (instant || prefersReducedMotion()) {
        gsap.set(pill, {
          x: targetLeft,
          width: targetWidth,
          opacity: 1,
          backgroundColor: pillBg,
          boxShadow: `0 0 20px -2px ${glowColor}`,
        });
        return;
      }

      // Single crisp rounded-full pill gliding smoothly with zero squash/distortion
      gsap.to(pill, {
        x: targetLeft,
        width: targetWidth,
        opacity: 1,
        backgroundColor: pillBg,
        boxShadow: `0 0 20px -2px ${glowColor}`,
        duration: 0.42,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    },
    [value, pillBg, glowColor]
  );

  useLayoutEffect(() => {
    const isFirst = !hasMountedRef.current;
    const valueChanged = prevValueRef.current !== value;
    hasMountedRef.current = true;
    prevValueRef.current = value;
    movePill(isFirst || !valueChanged);
  }, [movePill, value, items.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onResize = () => movePill(true);
    const ro = new ResizeObserver(onResize);
    ro.observe(track);
    window.addEventListener('resize', onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [movePill]);

  const padCls =
    size === 'sm'
      ? 'px-3 py-1.5 text-xs'
      : stackLabels
        ? 'px-1.5 py-2 text-[10px]'
        : 'px-3.5 py-2 text-[13px]';

  return (
    <div
      ref={trackRef}
      role={role === 'tablist' ? 'tablist' : undefined}
      aria-label={ariaLabel}
      className={`no-scrollbar relative inline-flex items-center overflow-x-auto rounded-full border p-1 ${className}`}
      style={{
        backgroundColor: 'rgba(17, 22, 34, 0.92)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Crisp rounded-full gliding pill */}
      <span
        ref={pillRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1 left-0 top-1 rounded-full opacity-0"
        style={{
          backgroundColor: pillBg,
          boxShadow: `0 0 20px -2px ${glowColor}`,
          willChange: 'transform, width',
        }}
      />

      {items.map((item) => {
        const active = item.id === value;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            ref={(el) => {
              btnRefs.current.set(item.id, el);
            }}
            type="button"
            role={role === 'tablist' ? 'tab' : undefined}
            aria-selected={role === 'tablist' ? active : undefined}
            aria-current={role === 'navigation' && active ? 'page' : undefined}
            onClick={() => onChange(item.id)}
            className={`studio-focus relative z-10 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full font-semibold transition-colors duration-300 active:scale-[0.94] ${
              stackLabels ? 'flex-col gap-0.5 leading-none' : 'gap-1.5 whitespace-nowrap'
            } ${fullWidthOnMobile ? 'flex-1' : ''} ${padCls}`}
            style={{
              color: active ? pillInk : 'var(--text-secondary)',
            }}
          >
            {Icon && (
              <Icon
                className={stackLabels ? 'h-4 w-4 shrink-0' : 'h-3.5 w-3.5 shrink-0'}
                strokeWidth={active ? 2.4 : 2}
              />
            )}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* =====================================================================
   2. MagneticButton — Subtle Cursor Pull on Fine Pointers
   ===================================================================== */

export function MagneticButton({
  children,
  strength = 0.24,
  maxOffset = 7,
  className = '',
  style,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  strength?: number;
  maxOffset?: number;
}) {
  const ref = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    if (!window.matchMedia(MEDIA.desktop).matches) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.34, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.34, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * strength;
      const dy = (e.clientY - (r.top + r.height / 2)) * strength;
      xTo(Math.max(-maxOffset, Math.min(maxOffset, dx)));
      yTo(Math.max(-maxOffset, Math.min(maxOffset, dy)));
    };

    const onLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.55,
        ease: 'elastic.out(1, 0.45)',
        overwrite: 'auto',
      });
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      gsap.killTweensOf(el);
    };
  }, [strength, maxOffset]);

  return (
    <button ref={ref} type={type} className={className} style={style} {...props}>
      {children}
    </button>
  );
}

/* =====================================================================
   3. ProgressButton — Button-to-Progress Sweep → Checkmark Done
   ===================================================================== */

export function ProgressButton({
  label,
  busyLabel = 'Working...',
  doneLabel = 'Done',
  durationMs = 680,
  onAction,
  icon,
  className = '',
  style,
}: {
  label: string;
  busyLabel?: string;
  doneLabel?: string;
  durationMs?: number;
  onAction: () => void | Promise<void>;
  icon?: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const [phase, setPhase] = useState<'idle' | 'running' | 'done'>('idle');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const trigger = () => {
    if (phase !== 'idle') return;
    setPhase('running');
    const t1 = window.setTimeout(() => {
      void onAction();
      setPhase('done');
      const t2 = window.setTimeout(() => setPhase('idle'), 1600);
      timersRef.current.push(t2);
    }, durationMs);
    timersRef.current.push(t1);
  };

  return (
    <MagneticButton
      type="button"
      onClick={trigger}
      className={`relative overflow-hidden ${className}`}
      style={{
        ...style,
        ['--progress-ms' as string]: `${durationMs}ms`,
      }}
      aria-live="polite"
    >
      {/* Sweeping progress fill inside button */}
      {phase === 'running' && (
        <span
          aria-hidden="true"
          className="btn-progress-fill pointer-events-none absolute inset-0"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.28)',
          }}
        />
      )}
      {phase === 'done' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundColor: 'rgba(209, 254, 23, 0.28)',
          }}
        />
      )}

      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {phase === 'done' ? (
          <>
            <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
            <span>{doneLabel}</span>
          </>
        ) : phase === 'running' ? (
          <span>{busyLabel}</span>
        ) : (
          <>
            {icon}
            <span>{label}</span>
          </>
        )}
      </span>
    </MagneticButton>
  );
}

/* =====================================================================
   4. HoldToConfirmButton — Press-and-Hold Radial/Bar Safety Action
   ===================================================================== */

export function HoldToConfirmButton({
  idleLabel,
  holdingLabel = 'Keep holding...',
  confirmedLabel = 'Done',
  holdMs = 800,
  onConfirm,
  icon,
  tone = 'danger',
  compact = false,
  className = '',
  title,
  ariaLabel,
}: {
  idleLabel?: string;
  holdingLabel?: string;
  confirmedLabel?: string;
  holdMs?: number;
  onConfirm: () => void;
  icon?: ReactNode;
  tone?: 'danger' | 'lime';
  compact?: boolean;
  className?: string;
  title?: string;
  ariaLabel?: string;
}) {
  const [progress, setProgress] = useState(0);
  const [state, setState] = useState<'idle' | 'holding' | 'done'>('idle');
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const cancel = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setState((s) => (s === 'done' ? 'done' : 'idle'));
    setProgress(0);
  }, []);

  useEffect(() => cancel, [cancel]);

  const startHold = () => {
    if (state === 'done') return;
    setState('holding');
    startRef.current = performance.now();

    const tick = (now: number) => {
      const pct = Math.min(1, (now - startRef.current) / holdMs);
      setProgress(pct);
      if (pct >= 1) {
        rafRef.current = null;
        setState('done');
        onConfirm();
        window.setTimeout(() => {
          setState('idle');
          setProgress(0);
        }, 1200);
        return;
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
  };

  const fillBg =
    tone === 'lime' ? 'var(--accent-lime)' : 'rgba(239, 68, 68, 0.85)';
  const ringColor = tone === 'lime' ? '#7CFF6B' : '#EF4444';

  return (
    <button
      type="button"
      title={title}
      aria-label={ariaLabel || idleLabel || 'Hold to confirm'}
      onPointerDown={startHold}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') cancel();
      }}
      className={`studio-focus relative inline-flex cursor-pointer select-none items-center justify-center overflow-hidden rounded-full border font-mono font-semibold transition-transform active:scale-[0.95] ${
        compact ? 'h-8 px-2.5 text-[11px]' : 'px-5 py-3 text-sm'
      } ${className}`}
      style={{
        backgroundColor:
          tone === 'lime' ? 'rgba(124, 255, 107, 0.1)' : 'var(--bg-surface-2)',
        borderColor:
          state === 'holding' || state === 'done'
            ? ringColor
            : 'var(--border-strong)',
        color:
          state === 'done' && tone === 'lime'
            ? '#070B13'
            : state === 'holding'
              ? '#FFFFFF'
              : tone === 'lime'
                ? 'var(--accent-lime)'
                : 'var(--text-secondary)',
      }}
    >
      {/* Live fill sweep */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0"
        style={{
          width: `${Math.round(progress * 100)}%`,
          backgroundColor: fillBg,
          transition: state === 'idle' ? 'width 200ms ease-out' : 'none',
        }}
      />

      <span
        className="relative z-10 inline-flex items-center gap-1.5"
        style={{
          color:
            progress > 0.55 && tone === 'lime'
              ? '#070B13'
              : undefined,
        }}
      >
        {state === 'done' ? (
          <>
            <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
            <span>{confirmedLabel}</span>
          </>
        ) : (
          <>
            {icon}
            {idleLabel && (
              <span>{state === 'holding' ? holdingLabel : idleLabel}</span>
            )}
          </>
        )}
      </span>
    </button>
  );
}

/* =====================================================================
   5. LiquidIconButton — Wavy Liquid Fill + Droplet Burst
   ===================================================================== */

const DROPLETS = [
  { dx: '-18px', dy: '-16px' },
  { dx: '17px', dy: '-15px' },
  { dx: '-20px', dy: '4px' },
  { dx: '20px', dy: '6px' },
  { dx: '0px', dy: '-22px' },
  { dx: '-8px', dy: '18px' },
];

export function LiquidIconButton({
  kind = 'heart',
  active,
  count,
  onToggle,
  ariaLabel,
  className = '',
}: {
  kind?: 'heart' | 'star' | 'bookmark';
  active: boolean;
  count?: number;
  onToggle: () => void;
  ariaLabel: string;
  className?: string;
}) {
  const [burstKey, setBurstKey] = useState(0);
  const clipId = useId();

  const color =
    kind === 'heart'
      ? '#FF4D6D'
      : kind === 'star'
        ? '#FFD166'
        : '#7CFF6B';

  const path =
    kind === 'heart'
      ? 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'
      : kind === 'star'
        ? 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'
        : 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z';

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!active) setBurstKey((k) => k + 1);
    onToggle();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      aria-pressed={active}
      className={`studio-focus relative inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1.5 transition-colors active:scale-90 ${className}`}
      style={{
        backgroundColor: active ? `${color}1A` : 'rgba(17, 22, 34, 0.82)',
        borderColor: active ? `${color}80` : 'var(--border-strong)',
        color: active ? color : 'var(--text-secondary)',
        boxShadow: active ? `0 0 16px -4px ${color}88` : 'none',
      }}
    >
      <span className="relative flex h-4 w-4 items-center justify-center">
        {/* Droplet burst on activate */}
        {burstKey > 0 &&
          active &&
          DROPLETS.map((d, i) => (
            <span
              key={`${burstKey}-${i}`}
              className="liquid-droplet"
              style={{
                backgroundColor: color,
                ['--dx' as string]: d.dx,
                ['--dy' as string]: d.dy,
              }}
            />
          ))}

        <svg
          key={burstKey}
          viewBox="0 0 24 24"
          className={`h-4 w-4 overflow-visible ${active && burstKey > 0 ? 'liquid-pop' : ''}`}
          aria-hidden="true"
        >
          <defs>
            <clipPath id={clipId}>
              <path d={path} />
            </clipPath>
          </defs>

          {/* Outline shell */}
          <path
            d={path}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Liquid rising wave clipped to icon shape */}
          <g clipPath={`url(#${clipId})`}>
            <g
              style={{
                transform: active ? 'translateY(0px)' : 'translateY(26px)',
                transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <path
                d="M-6 2 Q 0 -2, 6 2 T 18 2 T 30 2 L 30 28 L -6 28 Z"
                fill={color}
              />
            </g>
          </g>
        </svg>
      </span>

      {typeof count === 'number' && (
        <span className="font-mono text-[11px] font-bold tabular-nums">
          {count}
        </span>
      )}
    </button>
  );
}

/* =====================================================================
   6. OriginAwareMenu — Popover Scaling From Exact Trigger Corner
   ===================================================================== */

export function OriginAwareMenu({
  trigger,
  children,
  align = 'right',
}: {
  trigger: (opts: { open: boolean; toggle: () => void }) => ReactNode;
  children: (close: () => void) => ReactNode;
  align?: 'left' | 'right';
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      {trigger({ open, toggle: () => setOpen((v) => !v) })}

      {open && (
        <div
          className={`origin-menu-enter absolute top-[calc(100%+10px)] z-50 min-w-[232px] overflow-hidden rounded-2xl border p-2 backdrop-blur-xl ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
          style={{
            transformOrigin: align === 'right' ? 'top right' : 'top left',
            backgroundColor: 'rgba(13, 18, 28, 0.96)',
            borderColor: 'var(--border-strong)',
            boxShadow: '0 24px 60px -16px rgba(0, 0, 0, 0.9)',
          }}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

/* =====================================================================
   7. VelocityDragGrid — Drag-to-Reorder Cards With Velocity Tilt
   ===================================================================== */

export function VelocityDragCard({
  children,
  onClick,
  onDragStart,
  onDragMove,
  onDragEnd,
  isDragging,
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  onDragStart?: () => void;
  onDragMove?: (dx: number) => void;
  onDragEnd?: () => void;
  isDragging?: boolean;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastT: 0,
    tilt: 0,
  });

  const handleDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    if (e.button !== 0) return;
    const el = cardRef.current;
    if (!el) return;

    stateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastT: performance.now(),
      tilt: 0,
    };
    el.setPointerCapture(e.pointerId);
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    const el = cardRef.current;
    if (!s.active || !el) return;

    const dx = e.clientX - s.startX;
    const dy = e.clientY - s.startY;
    if (!s.moved && Math.hypot(dx, dy) > 8) {
      s.moved = true;
      onDragStart?.();
    }
    if (!s.moved) return;

    const now = performance.now();
    const dt = Math.max(8, now - s.lastT);
    const vx = (e.clientX - s.lastX) / dt; // px / ms
    s.lastX = e.clientX;
    s.lastT = now;

    // Velocity-proportional tilt damped smoothly
    const targetTilt = Math.max(-13, Math.min(13, vx * 16));
    s.tilt = s.tilt * 0.55 + targetTilt * 0.45;

    el.style.transform = `translate3d(${dx}px, ${dy * 0.35}px, 0) rotate(${s.tilt.toFixed(2)}deg) scale(1.03)`;
    el.style.zIndex = '40';
    el.style.boxShadow = '0 28px 60px -16px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(124,255,107,0.45)';
    onDragMove?.(dx);
  };

  const finish = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    const el = cardRef.current;
    if (!s.active || !el) return;
    const wasMoved = s.moved;
    s.active = false;
    s.moved = false;

    try {
      el.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if not captured
    }

    if (wasMoved) {
      gsap.to(el, {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 1,
        duration: 0.45,
        ease: 'elastic.out(1, 0.6)',
        clearProps: 'transform,zIndex,boxShadow',
      });
      onDragEnd?.();
    } else {
      onClick?.();
    }
  };

  return (
    <div
      ref={cardRef}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={finish}
      onPointerCancel={finish}
      className={`touch-none select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'} ${className}`}
      style={{ willChange: 'transform' }}
    >
      {children}
    </div>
  );
}
