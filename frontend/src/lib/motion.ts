import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger, Flip);

export { Flip, gsap, ScrollTrigger, useGSAP };

/** Shared motion duration tokens (seconds) */
export const DURATION = {
  fast: 0.2,
  base: 0.45,
  slow: 0.8,
} as const;

/** Shared easing curves aligned to crisp neo-brutalist physics */
export const EASE = {
  out: 'power3.out',
  inOut: 'power2.inOut',
  press: 'power2.out',
  snappy: 'back.out(1.4)',
  linear: 'none',
} as const;

/** Single source of truth for gsap.matchMedia() queries */
export const MEDIA = {
  desktop: '(min-width: 1024px) and (hover: hover) and (pointer: fine)',
  mobile: '(max-width: 1023px)',
  reduced: '(prefers-reduced-motion: reduce)',
  motionOk: '(prefers-reduced-motion: no-preference)',
} as const;

const INTRO_SESSION_KEY = 'portfolio-intro-seen';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia(MEDIA.reduced).matches;
}

export function hasSeenIntro(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markIntroSeen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
  } catch {
    // Ignore restricted storage contexts
  }
}

/**
 * Reusable single-element fade-up reveal.
 * Only animates GPU-composited transform and opacity.
 */
export function fadeUp(
  target: gsap.TweenTarget,
  opts: {
    y?: number;
    duration?: number;
    delay?: number;
    trigger?: gsap.DOMTarget;
    start?: string;
    reduced?: boolean;
  } = {}
): gsap.core.Tween {
  const {
    y = 24,
    duration = DURATION.base,
    delay = 0,
    trigger,
    start = 'top 85%',
    reduced = prefersReducedMotion(),
  } = opts;

  return gsap.from(target, {
    opacity: 0,
    y: reduced ? 0 : y,
    duration: reduced ? DURATION.fast : duration,
    delay,
    ease: EASE.out,
    overwrite: 'auto',
    clearProps: 'transform,opacity',
    ...(trigger
      ? {
          scrollTrigger: {
            trigger,
            start,
            once: true,
          },
        }
      : {}),
  });
}

/**
 * Reusable staggered reveal for sibling panels/cards.
 */
export function staggerIn(
  targets: gsap.TweenTarget,
  opts: {
    y?: number;
    scale?: number;
    stagger?: number;
    duration?: number;
    delay?: number;
    trigger?: gsap.DOMTarget;
    start?: string;
    reduced?: boolean;
  } = {}
): gsap.core.Tween {
  const {
    y = 32,
    scale = 1,
    stagger = 0.08,
    duration = DURATION.base,
    delay = 0,
    trigger,
    start = 'top 85%',
    reduced = prefersReducedMotion(),
  } = opts;

  return gsap.from(targets, {
    opacity: 0,
    y: reduced ? 0 : y,
    scale: reduced ? 1 : scale,
    duration: reduced ? DURATION.fast : duration,
    delay,
    stagger: reduced ? 0 : stagger,
    ease: EASE.out,
    overwrite: 'auto',
    clearProps: 'transform,opacity',
    ...(trigger
      ? {
          scrollTrigger: {
            trigger,
            start,
            once: true,
          },
        }
      : {}),
  });
}

/**
 * Attaches interruptible neo-brutalist press/release micro-interactions to a control.
 * Returns a cleanup function so listeners never leak.
 */
export function pressHover(el: HTMLElement | null): () => void {
  if (!el || prefersReducedMotion()) return () => {};

  const onEnter = () => {
    gsap.to(el, { x: 1, y: 1, duration: DURATION.fast * 0.65, ease: EASE.press, overwrite: 'auto' });
  };
  const onLeave = () => {
    gsap.to(el, { x: 0, y: 0, duration: DURATION.fast * 0.75, ease: EASE.out, overwrite: 'auto' });
  };
  const onDown = () => {
    gsap.to(el, { x: 2, y: 2, scale: 0.985, duration: 0.08, ease: EASE.press, overwrite: 'auto' });
  };
  const onUp = () => {
    gsap.to(el, { x: 1, y: 1, scale: 1, duration: DURATION.fast * 0.6, ease: EASE.out, overwrite: 'auto' });
  };

  el.addEventListener('pointerenter', onEnter);
  el.addEventListener('pointerleave', onLeave);
  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointerup', onUp);

  return () => {
    el.removeEventListener('pointerenter', onEnter);
    el.removeEventListener('pointerleave', onLeave);
    el.removeEventListener('pointerdown', onDown);
    el.removeEventListener('pointerup', onUp);
    gsap.killTweensOf(el);
  };
}

/**
 * Lightweight pointer-driven magnetic pull using gsap.quickTo (60fps, desktop only).
 */
export function magneticHover(el: HTMLElement | null, strength = 0.18): () => void {
  if (!el || prefersReducedMotion()) return () => {};
  if (!window.matchMedia(MEDIA.desktop).matches) return () => {};

  const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: EASE.out });
  const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: EASE.out });

  const onMove = (e: PointerEvent) => {
    const rect = el.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const relY = (e.clientY - (rect.top + rect.height / 2)) * strength;
    xTo(Math.max(-6, Math.min(6, relX)));
    yTo(Math.max(-6, Math.min(6, relY)));
  };

  const onLeave = () => {
    xTo(0);
    yTo(0);
  };

  el.addEventListener('pointermove', onMove, { passive: true });
  el.addEventListener('pointerleave', onLeave);

  return () => {
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerleave', onLeave);
    gsap.killTweensOf(el);
  };
}

/**
 * Creates a scoped gsap.matchMedia() helper with automatic revert cleanup.
 */
export function createMotionMatchMedia(): gsap.MatchMedia {
  return gsap.matchMedia();
}
