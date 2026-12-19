import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { prefersReducedMotion } from '../../lib/motion';

const LazyRiveRuntime = lazy(() => import('./RiveRuntime'));

// Cache asset existence checks so we never spam duplicate HEAD requests or 404 console errors
const rivAvailabilityCache = new Map<string, boolean>();

async function checkRivExists(src: string): Promise<boolean> {
  if (rivAvailabilityCache.has(src)) {
    return rivAvailabilityCache.get(src) ?? false;
  }
  try {
    const res = await fetch(src, { method: 'HEAD' });
    const ct = res.headers.get('content-type') ?? '';
    // Vite SPA fallback serves text/html for missing static files; reject HTML!
    const valid = res.ok && !ct.includes('text/html');
    rivAvailabilityCache.set(src, valid);
    return valid;
  } catch {
    rivAvailabilityCache.set(src, false);
    return false;
  }
}

interface RiveSlotProps {
  src: string;
  artboard: string;
  stateMachine: string;
  inputName?: string;
  inputValue?: boolean | number;
  width: number;
  height: number;
  className?: string;
  fallback: ReactNode;
}

/**
 * Lazy, zero-CLS Rive wrapper:
 * - Never blocks first paint (dynamic import via React.lazy).
 * - Respects prefers-reduced-motion (renders static fallback directly).
 * - Pauses automatically when scrolled offscreen via IntersectionObserver.
 * - Falls back cleanly to `fallback` when no `.riv` file is present yet or load fails.
 */
export function RiveSlot({
  src,
  artboard,
  stateMachine,
  inputName,
  inputValue,
  width,
  height,
  className,
  fallback,
}: RiveSlotProps) {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const [inView, setInView] = useState(true);
  const [canLoad, setCanLoad] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let active = true;
    void checkRivExists(src).then((exists) => {
      if (active && exists) setCanLoad(true);
    });
    return () => {
      active = false;
    };
  }, [src]);

  const showRive = canLoad && !failed && !prefersReducedMotion();

  return (
    <span
      ref={hostRef}
      className={`rive-slot ${className ?? ''}`}
      style={{ width, height }}
      aria-hidden="true"
    >
      {showRive ? (
        <Suspense fallback={fallback}>
          <LazyRiveRuntime
            src={src}
            artboard={artboard}
            stateMachine={stateMachine}
            inputName={inputName}
            inputValue={inputValue}
            paused={!inView}
            className="h-full w-full"
            onError={() => setFailed(true)}
          />
        </Suspense>
      ) : (
        fallback
      )}
    </span>
  );
}
