import {
  ArrowUpRight,
  Crown,
  Mouse,
  Play,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { PROFILE, type ResumeDocument } from '../data/profile';
import { GitHubIcon, LinkedInIcon } from './SocialIcons';

interface HeroSectionProps {
  onOpenResume: (id: ResumeDocument['id']) => void;
  onJumpToProjects: () => void;
}

export function HeroSection({ onOpenResume, onJumpToProjects }: HeroSectionProps) {
  const [avatarSrc, setAvatarSrc] = useState('/art/hero-avatar.jpg');

  return (
    <section
      id="home"
      className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24"
      aria-labelledby="hero-name"
    >
      {/* Organic Color Waves (sdcreations.co.in signature backdrop) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 360 380"
        className="pointer-events-none absolute -left-8 top-0 h-[280px] w-[280px] opacity-90 sm:h-[380px] sm:w-[380px]"
      >
        <path
          d="M0 0 H280 C250 80 185 100 140 165 C95 230 85 310 0 355 Z"
          fill="#7C3AED"
        />
        <path
          d="M0 0 H195 C165 65 110 85 78 140 C48 192 40 245 0 280 Z"
          fill="#8B5CF6"
          fillOpacity="0.65"
        />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 420 520"
        className="pointer-events-none absolute -right-10 -top-6 h-[320px] w-[280px] opacity-90 sm:h-[520px] sm:w-[420px]"
      >
        <path
          d="M110 0 H420 V460 C340 420 265 360 220 265 C180 180 160 85 110 0 Z"
          fill="#EF4444"
        />
        <path
          d="M210 0 H420 V360 C355 315 300 245 268 170 C245 115 232 55 210 0 Z"
          fill="#D71920"
          fillOpacity="0.55"
        />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 260 260"
        className="pointer-events-none absolute -bottom-12 -left-10 hidden h-[220px] w-[220px] opacity-85 sm:block"
      >
        <path
          d="M0 260 V40 C65 70 85 125 140 165 C188 200 218 225 240 260 Z"
          fill="#0284C7"
        />
        <path
          d="M0 260 V110 C55 135 72 175 118 205 C155 230 175 245 190 260 Z"
          fill="#38BDF8"
          fillOpacity="0.4"
        />
      </svg>

      {/* Subtle Floating Doodles */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-[22%] top-20 h-4 w-4 rounded-full"
        style={{ backgroundColor: '#7C3AED' }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-[28%] top-24 hidden h-6 w-6 rounded-full sm:block"
        style={{ backgroundColor: '#EF4444', opacity: 0.9 }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-[18%] top-32 h-2 w-2 rounded-full bg-white/70"
      />

      {/* Main 2-Column Hero */}
      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-10 lg:px-8">
        {/* Left: Typography Stack */}
        <div className="flex flex-col items-start">
          {/* Handwritten Intro */}
          <div data-intro="heading-line" className="mb-2 flex items-center gap-2.5">
            <span className="font-hand text-3xl font-semibold text-white/95 sm:text-4xl">
              Hey,
            </span>
            <span className="font-mono text-lg text-white/60" aria-hidden="true">
              ↘
            </span>
            <span className="font-marker text-2xl tracking-wide text-white sm:text-3xl">
              I&apos;M
            </span>
            <Crown
              className="h-6 w-6 -rotate-6"
              strokeWidth={2}
              style={{ color: 'var(--accent-yellow)' }}
              aria-hidden="true"
            />
          </div>

          {/* Massive Marker Display Name */}
          <div className="relative">
            <h1
              id="hero-name"
              data-intro="heading-line"
              className="font-marker marker-glow -rotate-1 text-[62px] leading-[0.95] tracking-tight text-white sm:text-[88px] lg:text-[108px]"
            >
              CHINMOY
            </h1>
            {/* Hand-painted electric lime underline slash */}
            <svg
              aria-hidden="true"
              viewBox="0 0 420 18"
              className="mt-2 h-3.5 w-full max-w-[380px] sm:max-w-[460px]"
              fill="none"
            >
              <path
                d="M4 11 C95 4 275 3 416 9"
                stroke="#7CFF6B"
                strokeWidth="7"
                strokeLinecap="round"
                style={{ filter: 'drop-shadow(0 0 12px rgba(124,255,107,0.6))' }}
              />
            </svg>
          </div>

          {/* Role Bullets */}
          <p
            data-intro="heading-line"
            className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[15px] font-bold text-white sm:text-[17px]"
          >
            <span>Full-Stack Engineer</span>
            <span style={{ color: 'var(--accent-lime)' }} aria-hidden="true">•</span>
            <span>Backend &amp; APIs</span>
            <span style={{ color: 'var(--accent-lime)' }} aria-hidden="true">•</span>
            <span>Flutter &amp; Android</span>
          </p>

          <p
            data-intro="heading-line"
            className="mt-3 max-w-xl text-sm leading-relaxed sm:text-[15.5px]"
            style={{ color: 'var(--text-muted)' }}
          >
            {PROFILE.shortBio} Built 2 production apps, 4 shipped systems, and a
            FastAPI + Qdrant RAG bot you can interrogate right below.
          </p>

          {/* Primary / Secondary Pill CTAs */}
          <div data-intro="heading-line" className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onJumpToProjects}
              className="pill-btn pill-btn-lime studio-focus px-6 py-3.5 text-[14.5px]"
            >
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full"
                style={{ backgroundColor: '#070B13', color: 'var(--accent-lime)' }}
                aria-hidden="true"
              >
                <Play className="h-2.5 w-2.5 fill-current" />
              </span>
              <span>View Projects</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenResume('fullstack')}
              className="pill-btn pill-btn-dark studio-focus px-6 py-3.5 text-[14.5px]"
            >
              <span>View Resume</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} style={{ color: 'var(--accent-lime)' }} />
            </button>
          </div>

          {/* Scroll Down + Social Row */}
          <div className="mt-10 flex flex-wrap items-center gap-5">
            <a
              href="#telemetry"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('telemetry')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="studio-focus inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] transition-colors hover:text-white"
              style={{ color: 'var(--text-muted)' }}
            >
              <Mouse className="h-4 w-4" strokeWidth={1.8} />
              <span>Scroll Down</span>
            </a>

            <div className="flex items-center gap-2.5">
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub profile"
                className="pill-btn pill-btn-dark studio-focus h-9 w-9 p-0"
              >
                <GitHubIcon className="h-4 w-4" />
              </a>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn profile"
                className="pill-btn pill-btn-dark studio-focus h-9 w-9 p-0"
              >
                <LinkedInIcon className="h-4 w-4" />
              </a>
              <Zap
                className="ml-1 h-4 w-4"
                strokeWidth={2.4}
                style={{ color: 'var(--accent-lime)' }}
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* Right: Anime Cel-Shaded Portrait Frame (Higgsfield HONOR × sdcreations.co.in) */}
        <div
          data-intro="sidebar"
          className="relative mx-auto w-full max-w-[390px] lg:ml-auto lg:mr-0 lg:max-w-[430px]"
        >
          {/* Yellow 4-point star sparkle near corner */}
          <Sparkles
            aria-hidden="true"
            className="pointer-events-none absolute -right-3 -top-4 z-20 h-7 w-7"
            style={{
              color: 'var(--accent-yellow)',
              filter: 'drop-shadow(0 0 12px rgba(255,209,102,0.55))',
            }}
          />

          {/* Cyan Comic Speech Bubble */}
          <div
            className="comic-bubble float-gentle absolute -left-2 -top-7 z-20 -rotate-2 px-4 py-2 sm:-left-8"
            style={{
              backgroundColor: 'var(--accent-cyan)',
              color: '#070B13',
            }}
          >
            <p className="font-marker text-xs leading-tight tracking-wide sm:text-[13px]">
              LET&apos;S BUILD
              <br />
              SOMETHING DOPE!
            </p>
            <span
              aria-hidden="true"
              className="absolute -bottom-2 right-7 h-4 w-4 rotate-45"
              style={{ backgroundColor: 'var(--accent-cyan)' }}
            />
          </div>

          {/* Portrait Container */}
          <div
            className="relative overflow-hidden rounded-[28px] border"
            style={{
              backgroundColor: '#131517',
              borderColor: 'rgba(255, 255, 255, 0.14)',
              boxShadow:
                '0 28px 70px -18px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(124, 255, 107, 0.12)',
            }}
          >
            <img
              src={avatarSrc}
              onError={() => {
                if (avatarSrc !== PROFILE.avatarUrl) setAvatarSrc(PROFILE.avatarUrl);
              }}
              alt={`Anime-styled portrait of ${PROFILE.name}`}
              width={512}
              height={512}
              className="aspect-[4/4.3] w-full object-cover object-top"
              loading="eager"
              decoding="async"
            />

            {/* Subtle bottom cinematic gradient */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
              style={{
                background:
                  'linear-gradient(to top, rgba(10, 13, 20, 0.88), transparent)',
              }}
            />

            {/* Subtle frame-time HUD badge top-right */}
            <div
              className="absolute right-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold backdrop-blur-md"
              style={{
                backgroundColor: 'rgba(10, 13, 20, 0.72)',
                borderColor: 'rgba(255, 255, 255, 0.14)',
                color: '#F4F7F5',
              }}
            >
              <span
                className="status-pulse h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: 'var(--accent-acid)' }}
              />
              <span>CH · 01</span>
            </div>
          </div>

          {/* Lightning bolt doodle left edge */}
          <Zap
            aria-hidden="true"
            className="pointer-events-none absolute -left-5 bottom-16 h-6 w-6 -rotate-12 fill-current"
            style={{ color: 'var(--accent-lime)' }}
          />

          {/* Bottom-Right Floating Studio Role Badge (sdcreations.co.in signature) */}
          <div
            className="absolute -bottom-5 right-2 z-20 flex items-center gap-3 rounded-2xl border px-4 py-2.5 backdrop-blur-xl sm:-right-4"
            style={{
              backgroundColor: 'rgba(17, 22, 34, 0.92)',
              borderColor: 'rgba(255, 255, 255, 0.14)',
              boxShadow: '0 18px 40px -12px rgba(0, 0, 0, 0.75)',
            }}
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl font-mono text-xs font-extrabold"
              style={{
                backgroundColor: 'rgba(124, 255, 107, 0.14)',
                color: 'var(--accent-lime)',
                border: '1px solid rgba(124, 255, 107, 0.35)',
              }}
              aria-hidden="true"
            >
              &lt;/&gt;
            </span>
            <div className="leading-tight">
              <div
                className="font-mono text-[10px] font-bold uppercase tracking-wider"
                style={{ color: 'var(--accent-lime)' }}
              >
                {PROFILE.status} · LVL 28
              </div>
              <div className="text-[13px] font-bold text-white">
                {PROFILE.role}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
