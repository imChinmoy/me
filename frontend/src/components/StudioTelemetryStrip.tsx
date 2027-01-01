import { BadgeCheck, Code2, Flame, FolderGit2, Layers, MapPin } from 'lucide-react';
import { useRef } from 'react';
import githubData from '../data/github-data.json';
import { PROFILE } from '../data/profile';
import { DURATION, EASE, MEDIA, createMotionMatchMedia, gsap, useGSAP } from '../lib/motion';

const LANG_COLORS = [
  '#D1FE17', // Acid lime (Higgsfield HONOR lead color)
  '#38BDF8', // Cyan
  '#FFD166', // Warm yellow
  '#8B5CF6', // Electric violet
  '#8A99AD', // Cool slate
];

export function StudioTelemetryStrip() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const mm = createMotionMatchMedia();
      mm.add(MEDIA.motionOk, () => {
        gsap.from('[data-lang-segment]', {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: DURATION.slow,
          stagger: 0.06,
          ease: EASE.out,
          scrollTrigger: {
            trigger: '[data-lang-bar]',
            start: 'top 90%',
            once: true,
          },
          clearProps: 'transform',
        });
      });
      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  const metrics = [
    { label: 'Public repos', value: String(githubData.publicRepos), icon: FolderGit2 },
    { label: 'Year contrib.', value: String(githubData.totalLastYear), icon: Code2 },
    { label: 'Longest streak', value: `${githubData.longestStreak}d`, icon: Flame },
    { label: 'Prod apps', value: '2', icon: Layers },
  ];

  return (
    <section
      ref={sectionRef}
      id="telemetry"
      className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8"
      aria-label="Engineering telemetry and language mix"
    >
      {/* Inspired by Higgsfield HONOR Anime Studio Telemetry Card */}
      <div
        className="studio-card grid grid-cols-1 gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] lg:items-center"
        style={{
          background:
            'linear-gradient(135deg, rgba(17, 22, 34, 0.96), rgba(19, 21, 23, 0.98))',
        }}
      >
        {/* Left: Creator identity + 4 HUD metric counters */}
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full font-marker text-sm"
                style={{
                  backgroundColor: 'var(--accent-acid)',
                  color: '#070B13',
                }}
              >
                CS
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[15px] font-bold text-white">
                    {PROFILE.name}
                  </span>
                  <BadgeCheck
                    className="h-4.5 w-4.5 fill-[#7CFF6B] text-[#070B13]"
                    aria-label="Verified profile"
                  />
                </div>
                <div
                  className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-xs"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <span>@{PROFILE.handle}</span>
                  <span>·</span>
                  <span>AKGEC B.Tech CS &apos;28</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    Noida, IN
                  </span>
                </div>
              </div>
            </div>

            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="studio-chip studio-chip-interactive studio-focus"
            >
              GitHub Synced
            </a>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {metrics.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.label}
                  className="studio-panel flex flex-col gap-1 px-4 py-3"
                >
                  <div
                    className="flex items-center gap-1.5 font-mono text-[11px]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-lime)' }} />
                    <span>{m.label}</span>
                  </div>
                  <div className="font-mono text-2xl font-bold tabular-nums tracking-tight text-white">
                    {m.value}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Segmented Language Mix Bar (HONOR model-mix homage) */}
        <div
          className="flex flex-col gap-4 border-t pt-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p
                className="font-mono text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                Stack Telemetry
              </p>
              <h2 className="mt-0.5 text-base font-bold text-white">
                GitHub Language Mix
              </h2>
            </div>
            <span
              className="rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold"
              style={{
                borderColor: 'rgba(209, 254, 23, 0.35)',
                backgroundColor: 'rgba(209, 254, 23, 0.08)',
                color: 'var(--accent-acid)',
              }}
            >
              Live repos
            </span>
          </div>

          {/* Segmented Horizontal Progress Bar */}
          <div
            data-lang-bar
            className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/10"
            role="img"
            aria-label="GitHub repository language distribution"
          >
            {PROFILE.languages.map((lang, idx) => (
              <div
                key={lang.name}
                data-lang-segment
                className="h-full border-r border-[#0A0D14] last:border-r-0"
                style={{
                  width: `${lang.percent}%`,
                  backgroundColor: LANG_COLORS[idx % LANG_COLORS.length],
                }}
                title={`${lang.name}: ${lang.percent}%`}
              />
            ))}
          </div>

          {/* Legend */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {PROFILE.languages.map((lang, idx) => (
              <div
                key={lang.name}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <span className="flex min-w-0 items-center gap-2 text-white/90">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: LANG_COLORS[idx % LANG_COLORS.length] }}
                    aria-hidden="true"
                  />
                  <span className="truncate font-medium">{lang.name}</span>
                </span>
                <span
                  className="font-mono font-semibold tabular-nums"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {lang.percent}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
