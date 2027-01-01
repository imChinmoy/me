import { Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../lib/motion';

interface BotCompanionProps {
  onOpenBot: (prompt?: string) => void;
  variant?: 'stage' | 'mini';
}

const IDLE_QUIPS: Array<{ text: string; prompt?: string }> = [
  { text: 'Click me to chat!', prompt: undefined },
  { text: 'Test me: yes/no only!', prompt: 'is he qualified for system engineer role ? yes or no only' },
  { text: 'Ask about Kairos', prompt: 'Break down the Kairos project (SIH 2026) in detail.' },
  { text: '47d LeetCode streak!', prompt: 'What are Chinmoy’s LeetCode stats?' },
  { text: 'Want to hire him?', prompt: 'Why is Chinmoy a fit for a backend engineer role?' },
  { text: 'Ask about Ixia AI', prompt: 'Tell me about Ixia, Chinmoy’s terminal AI coding agent.' },
];

type BotMood = 'idle' | 'blink' | 'wave' | 'hop' | 'peek' | 'wink';

export function BotCompanion({ onOpenBot, variant = 'stage' }: BotCompanionProps) {
  const mascotRef = useRef<HTMLDivElement | null>(null);
  const armRef = useRef<SVGGElement | null>(null);
  const eyesRef = useRef<SVGGElement | null>(null);
  const [mood, setMood] = useState<BotMood>('idle');
  const [quipIdx, setQuipIdx] = useState(0);

  // Random playful autonomous behaviors (blinking, hopping, peeking, waving, winking)
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const quipTimer = window.setInterval(() => {
      setQuipIdx((i) => (i + 1) % IDLE_QUIPS.length);
    }, 3600);

    const actionTimer = window.setInterval(() => {
      const actions: BotMood[] = ['blink', 'wave', 'hop', 'peek', 'wink'];
      const pick = actions[Math.floor(Math.random() * actions.length)];
      setMood(pick);

      const mascot = mascotRef.current;
      const arm = armRef.current;
      const eyes = eyesRef.current;

      if (pick === 'blink' && eyes) {
        gsap
          .timeline()
          .to(eyes, { scaleY: 0.12, transformOrigin: 'center center', duration: 0.08 })
          .to(eyes, { scaleY: 1, duration: 0.12 });
      } else if (pick === 'hop' && mascot) {
        gsap
          .timeline()
          .to(mascot, { y: -18, scaleX: 0.94, scaleY: 1.07, duration: 0.18, ease: 'power2.out' })
          .to(mascot, { y: 0, scaleX: 1.08, scaleY: 0.92, duration: 0.16, ease: 'power2.in' })
          .to(mascot, { scaleX: 1, scaleY: 1, duration: 0.3, ease: 'elastic.out(1, 0.5)' });
      } else if (pick === 'wave' && arm) {
        gsap
          .timeline()
          .to(arm, { rotation: -28, transformOrigin: '20% 80%', duration: 0.16 })
          .to(arm, { rotation: 16, duration: 0.16 })
          .to(arm, { rotation: -22, duration: 0.16 })
          .to(arm, { rotation: 0, duration: 0.25, ease: 'power2.out' });
      } else if (pick === 'peek' && mascot) {
        gsap
          .timeline()
          .to(mascot, { x: 10, rotation: 7, duration: 0.28, ease: 'power2.out' })
          .to(mascot, { x: -10, rotation: -7, duration: 0.42, ease: 'power2.inOut' })
          .to(mascot, { x: 0, rotation: 0, duration: 0.32, ease: 'power2.out' });
      } else if (pick === 'wink' && mascot) {
        gsap
          .timeline()
          .to(mascot, { rotation: -6, scale: 1.05, duration: 0.18, ease: 'power2.out' })
          .to(mascot, { rotation: 0, scale: 1, duration: 0.35, ease: 'elastic.out(1, 0.5)' });
      }

      window.setTimeout(() => setMood('idle'), 900);
    }, 2900);

    // Continuous gentle float
    let floatTween: gsap.core.Tween | null = null;
    if (mascotRef.current) {
      floatTween = gsap.to(mascotRef.current, {
        y: -7,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }

    return () => {
      window.clearInterval(quipTimer);
      window.clearInterval(actionTimer);
      floatTween?.kill();
    };
  }, []);

  const currentQuip = IDLE_QUIPS[quipIdx];

  const handleClick = (prompt?: string) => {
    const el = mascotRef.current;
    if (el && !prefersReducedMotion()) {
      gsap.fromTo(
        el,
        { scale: 1 },
        { scale: 0.88, duration: 0.1, yoyo: true, repeat: 1, ease: 'power2.out' }
      );
    }
    onOpenBot(prompt);
  };

  if (variant === 'mini') {
    return (
      <div className="fixed bottom-20 right-4 z-40 lg:bottom-6 lg:right-6">
        <button
          type="button"
          onClick={() => handleClick()}
          aria-label="Open AskMyBot assistant"
          className="studio-focus group relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border transition-transform hover:scale-110 active:scale-95"
          style={{
            backgroundColor: '#111622',
            borderColor: 'rgba(124, 255, 107, 0.55)',
            boxShadow: '0 12px 30px -8px rgba(0,0,0,0.85), 0 0 22px -6px rgba(124,255,107,0.55)',
          }}
        >
          <div ref={mascotRef} className="h-11 w-11">
            <BotSvg eyesRef={eyesRef} armRef={armRef} mood={mood} />
          </div>
          <span
            className="status-pulse absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#0A0D14]"
            style={{ backgroundColor: '#7CFF6B' }}
          />
        </button>
      </div>
    );
  }

  return (
    <div
      className="studio-card relative flex h-full min-h-[300px] flex-col items-center justify-between overflow-hidden p-6 text-center"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, rgba(124, 255, 107, 0.14) 0%, rgba(124, 58, 237, 0.08) 42%, var(--bg-surface) 78%)',
        borderColor: 'rgba(124, 255, 107, 0.25)',
      }}
    >
      {/* Subtle orbital ring */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[220px] w-[220px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed opacity-20"
        style={{ borderColor: 'var(--accent-lime)' }}
      />

      {/* Top badge */}
      <div className="relative z-10 flex w-full items-center justify-between">
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-semibold"
          style={{
            borderColor: 'rgba(124, 255, 107, 0.32)',
            backgroundColor: 'rgba(124, 255, 107, 0.1)',
            color: 'var(--accent-lime)',
          }}
        >
          <span className="status-pulse h-1.5 w-1.5 rounded-full" style={{ backgroundColor: '#7CFF6B' }} />
          AskMyBot · Live
        </span>
        <Sparkles className="h-4 w-4" style={{ color: 'var(--accent-yellow)' }} aria-hidden="true" />
      </div>

      {/* Rotating clickable speech bubble */}
      <button
        type="button"
        onClick={() => handleClick(currentQuip.prompt)}
        className="comic-bubble studio-focus relative z-10 mt-3 max-w-[230px] cursor-pointer px-4 py-2 text-xs font-extrabold transition-transform hover:-translate-y-0.5 active:scale-95"
        style={{
          backgroundColor: 'var(--accent-cyan)',
          color: '#070B13',
        }}
      >
        <span>{currentQuip.text}</span>
        <span
          aria-hidden="true"
          className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45"
          style={{ backgroundColor: 'var(--accent-cyan)' }}
        />
      </button>

      {/* Alive moving mascot button */}
      <button
        type="button"
        onClick={() => handleClick()}
        aria-label="Open full AskMyBot chat console"
        className="studio-focus relative z-10 my-2 flex cursor-pointer items-center justify-center rounded-full p-2 transition-transform hover:scale-105 active:scale-95"
      >
        <div ref={mascotRef} className="h-[144px] w-[144px] sm:h-[164px] sm:w-[164px]">
          <BotSvg eyesRef={eyesRef} armRef={armRef} mood={mood} />
        </div>
      </button>

      {/* Bottom CTA hint */}
      <div className="relative z-10 flex flex-col items-center gap-2">
        <p className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
          Tap the bot to open full AI console
        </p>
        <div className="flex flex-wrap justify-center gap-1.5">
          {['Yes/No test', 'Kairos', 'LeetCode'].map((label) => {
            const p =
              label === 'Yes/No test'
                ? 'is he qualified for system engineer role ? yes or no only'
                : label === 'Kairos'
                  ? 'Break down the Kairos project (SIH 2026) in detail.'
                  : 'What are Chinmoy’s LeetCode stats?';
            return (
              <button
                key={label}
                type="button"
                onClick={() => handleClick(p)}
                className="studio-chip studio-chip-interactive studio-focus py-1 text-[11px]"
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function BotSvg({
  eyesRef,
  armRef,
  mood,
}: {
  eyesRef: React.RefObject<SVGGElement | null>;
  armRef: React.RefObject<SVGGElement | null>;
  mood: BotMood;
}) {
  return (
    <svg viewBox="0 0 140 140" className="h-full w-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)]">
      {/* Glow shadow under bot */}
      <ellipse cx="70" cy="126" rx="34" ry="7" fill="rgba(124,255,107,0.22)" />

      {/* Left Antenna */}
      <line x1="50" y1="30" x2="40" y2="14" stroke="#8B5CF6" strokeWidth="4" strokeLinecap="round" />
      <circle cx="40" cy="13" r="6" fill="#FFD166" />

      {/* Right Antenna */}
      <line x1="90" y1="30" x2="100" y2="14" stroke="#7CFF6B" strokeWidth="4" strokeLinecap="round" />
      <circle cx="100" cy="13" r="6" fill="#7CFF6B" />

      {/* Waving Right Arm */}
      <g ref={armRef}>
        <path
          d="M108 76 C124 72 128 58 122 48"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <circle cx="122" cy="46" r="7" fill="#7CFF6B" stroke="#0A0D14" strokeWidth="2.5" />
      </g>

      {/* Left resting arm */}
      <path
        d="M32 76 C18 82 18 96 26 102"
        fill="none"
        stroke="#94A3B8"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <circle cx="26" cy="102" r="6.5" fill="#38BDF8" stroke="#0A0D14" strokeWidth="2.5" />

      {/* Torso / Hover Pod */}
      <rect
        x="42"
        y="84"
        width="56"
        height="30"
        rx="14"
        fill="#161D2B"
        stroke="#7CFF6B"
        strokeWidth="2.5"
      />
      <rect x="57" y="94" width="26" height="10" rx="5" fill="#0A0D14" />
      <circle cx="64" cy="99" r="3" fill="#7CFF6B" />
      <circle cx="72" cy="99" r="3" fill="#38BDF8" />
      <circle cx="80" cy="99" r="3" fill="#FFD166" />

      {/* Main Anime Helmet Head */}
      <rect
        x="28"
        y="28"
        width="84"
        height="62"
        rx="26"
        fill="#1C2435"
        stroke="#F4F7F5"
        strokeWidth="2.5"
      />
      {/* Head ear accents */}
      <rect x="19" y="49" width="9" height="22" rx="4.5" fill="#7C3AED" />
      <rect x="112" y="49" width="9" height="22" rx="4.5" fill="#7CFF6B" />

      {/* Dark Visor Screen */}
      <rect x="38" y="40" width="64" height="38" rx="16" fill="#070B13" />

      {/* Expressive Eyes */}
      <g ref={eyesRef}>
        {mood === 'wink' ? (
          <>
            <path d="M51 59 Q56 54 61 59" fill="none" stroke="#7CFF6B" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="83" cy="58" rx="7" ry="8.5" fill="#7CFF6B" />
            <circle cx="85" cy="55" r="2.6" fill="#FFFFFF" />
          </>
        ) : (
          <>
            <ellipse cx="56" cy="58" rx="7" ry="8.5" fill="#7CFF6B" />
            <circle cx="58" cy="55" r="2.6" fill="#FFFFFF" />
            <ellipse cx="84" cy="58" rx="7" ry="8.5" fill="#7CFF6B" />
            <circle cx="86" cy="55" r="2.6" fill="#FFFFFF" />
          </>
        )}
      </g>

      {/* Cute mouth / status line */}
      <path
        d={mood === 'hop' || mood === 'wave' ? 'M63 69 Q70 76 77 69' : 'M65 70 Q70 73 75 70'}
        fill="none"
        stroke="#38BDF8"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Cheek blushes */}
      <ellipse cx="46" cy="67" rx="4" ry="2.2" fill="rgba(255,77,109,0.5)" />
      <ellipse cx="94" cy="67" rx="4" ry="2.2" fill="rgba(255,77,109,0.5)" />
    </svg>
  );
}
