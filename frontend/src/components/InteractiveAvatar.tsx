import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/profile';
import { gsap, MEDIA, prefersReducedMotion } from '../lib/motion';

const PERSONALITIES = [
  { id: 'coder', src: '/art/avatar-coder.jpg', accent: '#7CFF6B', glow: 'rgba(124,255,107,0.42)', ring: 'rgba(124,58,237,0.38)' },
  { id: 'focus', src: '/art/avatar-focus.jpg', accent: '#38BDF8', glow: 'rgba(56,189,248,0.45)', ring: 'rgba(124,58,237,0.42)' },
  { id: 'hype', src: '/art/avatar-hype.jpg', accent: '#FFD166', glow: 'rgba(255,209,102,0.48)', ring: 'rgba(124,255,107,0.4)' },
  { id: 'chill', src: '/art/avatar-chill.jpg', accent: '#8B5CF6', glow: 'rgba(139,92,246,0.48)', ring: 'rgba(56,189,248,0.4)' },
] as const;

export function InteractiveAvatar() {
  const [idx, setIdx] = useState(0);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const ringOuterRef = useRef<HTMLDivElement | null>(null);
  const haloRef = useRef<HTMLDivElement | null>(null);
  const circleRef = useRef<HTMLDivElement | null>(null);
  const imgWrapRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);

  const current = PERSONALITIES[idx];

  // Auto-cycle moods smoothly every 3.8s — zero manual buttons/options
  useEffect(() => {
    const timer = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % PERSONALITIES.length);
      const circle = circleRef.current;
      if (circle && !prefersReducedMotion()) {
        gsap
          .timeline()
          .to(circle, { scale: 0.94, duration: 0.14, ease: 'power2.out' })
          .to(circle, { scale: 1.03, duration: 0.18, ease: 'power2.out' })
          .to(circle, { scale: 1, duration: 0.42, ease: 'elastic.out(1, 0.55)' });
      }
    }, 3800);
    return () => window.clearInterval(timer);
  }, []);

  // Pronounced, alive full-hero cursor tracking:
  // - Strong magnetic shift (x/y)
  // - Deep 3D tilt (rotationX / rotationY up to ±24deg)
  // - Inner portrait parallax window effect
  // - Counter-moving expanded circular aura backdrop
  // - Live cursor-tracking specular spotlight glare
  useEffect(() => {
    const stage = stageRef.current;
    const circle = circleRef.current;
    const imgWrap = imgWrapRef.current;
    const halo = haloRef.current;
    const ringOuter = ringOuterRef.current;
    const glare = glareRef.current;
    if (!stage || !circle || !imgWrap || !halo || !ringOuter || !glare) return;
    if (prefersReducedMotion()) return;
    if (!window.matchMedia(MEDIA.desktop).matches) return;

    const host = (stage.closest('section') ?? window) as HTMLElement | Window;

    gsap.set(circle, { transformPerspective: 720, transformStyle: 'preserve-3d' });

    const cX = gsap.quickTo(circle, 'x', { duration: 0.28, ease: 'power3.out' });
    const cY = gsap.quickTo(circle, 'y', { duration: 0.28, ease: 'power3.out' });
    const cRX = gsap.quickTo(circle, 'rotationX', { duration: 0.28, ease: 'power3.out' });
    const cRY = gsap.quickTo(circle, 'rotationY', { duration: 0.28, ease: 'power3.out' });

    const iX = gsap.quickTo(imgWrap, 'x', { duration: 0.26, ease: 'power3.out' });
    const iY = gsap.quickTo(imgWrap, 'y', { duration: 0.26, ease: 'power3.out' });

    const hX = gsap.quickTo(halo, 'x', { duration: 0.42, ease: 'power2.out' });
    const hY = gsap.quickTo(halo, 'y', { duration: 0.42, ease: 'power2.out' });

    const rX = gsap.quickTo(ringOuter, 'x', { duration: 0.5, ease: 'power2.out' });
    const rY = gsap.quickTo(ringOuter, 'y', { duration: 0.5, ease: 'power2.out' });
    const rRot = gsap.quickTo(ringOuter, 'rotation', { duration: 0.6, ease: 'power2.out' });

    const onMove = (ev: Event) => {
      const e = ev as PointerEvent;
      const rect = stage.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      // Normalized [-1, 1] relative to comfortable radius around the avatar
      const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / 360));
      const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / 280));

      // Strong magnetic pull + deep 3D tilt
      cX(nx * 24);
      cY(ny * 18);
      cRY(nx * 24);
      cRX(-ny * 20);

      // Inner image slides opposite/deeper inside the circular mask
      iX(nx * -12);
      iY(ny * -10);

      // Expanded backdrop aura drifts softly in opposite parallax for depth
      hX(nx * -18);
      hY(ny * -14);

      // Outer orbit ring floats & turns subtly with cursor angle
      rX(nx * -10);
      rY(ny * -8);
      rRot(nx * 28);

      // Specular spotlight tracks cursor position across circle surface
      const gx = 50 + nx * 42;
      const gy = 50 + ny * 42;
      glare.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.06) 32%, transparent 64%)`;
      glare.style.opacity = '1';
    };

    const onLeave = () => {
      cX(0);
      cY(0);
      cRX(0);
      cRY(0);
      iX(0);
      iY(0);
      hX(0);
      hY(0);
      rX(0);
      rY(0);
      rRot(0);
      glare.style.opacity = '0';
    };

    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);
    return () => {
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      gsap.killTweensOf([circle, imgWrap, halo, ringOuter]);
    };
  }, []);

  const triggerBounce = () => {
    setIdx((prev) => (prev + 1) % PERSONALITIES.length);
    const circle = circleRef.current;
    if (circle && !prefersReducedMotion()) {
      gsap
        .timeline()
        .to(circle, { scale: 0.88, duration: 0.1, ease: 'power2.out' })
        .to(circle, { scale: 1.07, duration: 0.14, ease: 'power2.out' })
        .to(circle, { scale: 1, duration: 0.42, ease: 'elastic.out(1, 0.45)' });
    }
  };

  return (
    <div
      ref={stageRef}
      className="relative flex h-[240px] w-[240px] shrink-0 items-center justify-center sm:h-[268px] sm:w-[268px]"
    >
      {/* Expanded outer rounded dashed orbit ring — larger than avatar */}
      <div
        ref={ringOuterRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 rounded-full border border-dashed transition-colors duration-500"
        style={{
          borderColor: `${current.accent}55`,
          willChange: 'transform',
        }}
      />

      {/* Expanded glowing circular backdrop aura — significantly larger than portrait circle */}
      <div
        ref={haloRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1 rounded-full blur-xl transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 30% 30%, ${current.glow}, ${current.ring} 58%, transparent 78%)`,
          willChange: 'transform',
        }}
      />

      {/* Secondary crisp expanded circular rim layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-1.5 rounded-full transition-all duration-500"
        style={{
          background: `linear-gradient(135deg, ${current.accent}55, transparent 48%, ${current.ring} 100%)`,
          boxShadow: `0 0 42px -6px ${current.glow}`,
        }}
      />

      {/* Pure Circular Portrait (no mood buttons, no labels, strong cursor tilt & parallax) */}
      <div
        ref={circleRef}
        onClick={triggerBounce}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerBounce();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`Interactive avatar of ${PROFILE.name}`}
        className="studio-focus relative h-[204px] w-[204px] cursor-pointer overflow-hidden rounded-full border-2 sm:h-[228px] sm:w-[228px]"
        style={{
          borderColor: current.accent,
          backgroundColor: '#0A0D14',
          boxShadow: `0 24px 55px -12px rgba(0, 0, 0, 0.9), 0 0 32px -6px ${current.glow}`,
          transition: 'border-color 500ms ease, box-shadow 500ms ease',
          willChange: 'transform',
        }}
      >
        <div
          ref={imgWrapRef}
          className="h-full w-full scale-[1.16]"
          style={{ willChange: 'transform' }}
        >
          {PERSONALITIES.map((p, i) => (
            <img
              key={p.id}
              src={p.src}
              alt={`${PROFILE.name} anime avatar`}
              width={400}
              height={400}
              loading="eager"
              decoding="async"
              className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-top transition-opacity duration-700 ease-out"
              style={{
                opacity: i === idx ? 1 : 0,
              }}
            />
          ))}
        </div>

        {/* Live cursor-tracking specular glare overlay */}
        <div
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-300"
        />
      </div>
    </div>
  );
}
