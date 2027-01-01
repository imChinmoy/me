import { Code2, Columns2, ExternalLink, RefreshCw, Terminal } from 'lucide-react';
import { useMemo, useState } from 'react';
import githubData from '../data/github-data.json';
import leetcodeData from '../data/leetcode-data.json';
import { GitHubIcon } from './SocialIcons';
import { GlideTabs } from './ui/TactileUI';

export interface HeatmapDay {
  date: string;
  count: number;
  level: number;
}

interface DayCell {
  date: string;
  dateLabel: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

type HeatmapMode = 'split' | 'github' | 'leetcode';

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const GH_COLORS = ['#161D2B', '#1D4A2D', '#2F8545', '#5FE063', '#D1FE17'];
const LC_COLORS = ['#161D2B', '#5C4110', '#A16207', '#F59E0B', '#FFD166'];

function buildMatrix(raw: HeatmapDay[]) {
  if (!raw.length) {
    return { columns: [] as (DayCell | null)[][], monthLabels: [] as string[] };
  }

  const parsed: DayCell[] = raw.map((entry) => {
    const [y, m, d] = entry.date.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const lvl = Math.min(4, Math.max(0, entry.level)) as 0 | 1 | 2 | 3 | 4;
    return {
      date: entry.date,
      dateLabel: dt.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      count: entry.count,
      level: lvl,
    };
  });

  const [sy, sm, sd] = parsed[0].date.split('-').map(Number);
  const startDayOfWeek = new Date(sy, sm - 1, sd).getDay();
  const padded: (DayCell | null)[] = [
    ...Array.from({ length: startDayOfWeek }, () => null),
    ...parsed,
  ];

  const weeks: (DayCell | null)[][] = [];
  for (let i = 0; i < padded.length; i += 7) {
    weeks.push(padded.slice(i, i + 7));
  }

  const labels = weeks.map((week, idx) => {
    const firstReal = week.find((c) => c !== null);
    if (!firstReal) return '';
    const month = Number(firstReal.date.split('-')[1]) - 1;
    const prevWeek = idx > 0 ? weeks[idx - 1].find((c) => c !== null) : null;
    const prevMonth = prevWeek ? Number(prevWeek.date.split('-')[1]) - 1 : -1;
    return month !== prevMonth ? MONTH_SHORT[month] : '';
  });

  return { columns: weeks, monthLabels: labels };
}

function formatSyncDate(iso: string): string {
  if (!iso) return 'Not synced';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return 'synced';
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function HeatmapCanvas({
  raw,
  palette,
  unitLabel,
  accentColor,
  ariaLabel,
  compact,
  onHover,
}: {
  raw: HeatmapDay[];
  palette: string[];
  unitLabel: string;
  accentColor: string;
  ariaLabel: string;
  compact?: boolean;
  onHover: (day: DayCell | null) => void;
}) {
  const { columns, monthLabels } = useMemo(() => buildMatrix(raw), [raw]);
  const cellClass = compact ? 'h-[9px] w-[9px]' : 'h-[11px] w-[11px]';
  const gapClass = compact ? 'gap-[3px]' : 'gap-[3.5px]';
  const labelW = compact ? 'w-[9px]' : 'w-[11px]';

  return (
    <div className="custom-scroll overflow-x-auto pb-1">
      <div className="inline-block min-w-max">
        <div className={`mb-1.5 grid grid-flow-col ${gapClass}`}>
          {monthLabels.map((label, idx) => (
            <span
              key={idx}
              className={`${labelW} font-mono text-[9.5px] leading-none`}
              style={{ color: 'var(--text-muted)' }}
            >
              {label}
            </span>
          ))}
        </div>

        <div
          className={`grid grid-flow-col ${gapClass}`}
          onMouseLeave={() => onHover(null)}
          role="img"
          aria-label={ariaLabel}
        >
          {columns.map((week, wIdx) => (
            <div key={wIdx} className={`grid grid-rows-7 ${gapClass}`}>
              {week.map((day, dIdx) =>
                day ? (
                  <button
                    key={day.date}
                    type="button"
                    onMouseEnter={() => onHover(day)}
                    onFocus={() => onHover(day)}
                    aria-label={`${day.count} ${unitLabel}${day.count === 1 ? '' : 's'} on ${day.dateLabel}`}
                    className={`${cellClass} cursor-pointer rounded-[2px] transition-transform hover:scale-125 focus-visible:outline-1`}
                    style={{
                      backgroundColor: palette[day.level],
                      outlineColor: accentColor,
                    }}
                  />
                ) : (
                  <span key={`empty-${wIdx}-${dIdx}`} className={cellClass} />
                )
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function GitHubHeatmapCard({ compact = false }: { compact?: boolean }) {
  const [hovered, setHovered] = useState<DayCell | null>(null);
  const syncedLabel = formatSyncDate(githubData.syncedAt);

  return (
    <article className="studio-card flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: 'rgba(124, 255, 107, 0.12)',
                borderColor: 'rgba(124, 255, 107, 0.3)',
                color: 'var(--accent-lime)',
              }}
            >
              <GitHubIcon className="h-3.5 w-3.5" />
            </span>
            <h3 className="text-[15px] font-bold text-white">GitHub Activity</h3>
            <a
              href={githubData.profileUrl}
              target="_blank"
              rel="noreferrer"
              className="studio-chip studio-chip-interactive studio-focus py-0.5 text-[11px]"
            >
              <span>@{githubData.username}</span>
              <ExternalLink className="h-2.5 w-2.5" strokeWidth={2.2} />
            </a>
          </div>
          <p className="mt-1.5 font-mono text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {hovered
              ? `${hovered.count} contribution${hovered.count === 1 ? '' : 's'} on ${hovered.dateLabel}`
              : `${githubData.totalLastYear} contributions · streak ${githubData.longestStreak}d · ${githubData.publicRepos} repos`}
          </p>
        </div>

        <span
          className="inline-flex items-center gap-1 font-mono text-[10.5px]"
          style={{ color: 'var(--text-muted)' }}
        >
          <RefreshCw className="h-3 w-3" />
          {syncedLabel}
        </span>
      </div>

      <HeatmapCanvas
        raw={githubData.contributions as HeatmapDay[]}
        palette={GH_COLORS}
        unitLabel="contribution"
        accentColor="#7CFF6B"
        ariaLabel={`GitHub contribution heatmap for ${githubData.username}`}
        compact={compact}
        onHover={setHovered}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 font-mono text-[11px]" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
        <span>Current streak: <strong className="text-white">{githubData.currentStreak}d</strong></span>
        <div className="flex items-center gap-1">
          <span>Less</span>
          {GH_COLORS.map((c) => (
            <span key={c} className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: c }} aria-hidden="true" />
          ))}
          <span>More</span>
        </div>
      </div>
    </article>
  );
}

export function LeetCodeHeatmapCard({ compact = false }: { compact?: boolean }) {
  const [hovered, setHovered] = useState<DayCell | null>(null);
  const lc = leetcodeData as {
    configured: boolean;
    username: string;
    syncedAt: string;
    profileUrl: string;
    ranking: number | null;
    totalSolved: number;
    easySolved: number;
    mediumSolved: number;
    hardSolved: number;
    totalActiveDays: number;
    longestStreak: number;
    totalLastYear: number;
    contributions: HeatmapDay[];
  };

  const totalDifficulty = Math.max(1, lc.easySolved + lc.mediumSolved + lc.hardSolved);

  return (
    <article className="studio-card flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: 'rgba(255, 209, 102, 0.12)',
                borderColor: 'rgba(255, 209, 102, 0.35)',
                color: 'var(--accent-yellow)',
              }}
            >
              <Code2 className="h-3.5 w-3.5" strokeWidth={2.2} />
            </span>
            <h3 className="text-[15px] font-bold text-white">LeetCode Activity</h3>
            {lc.configured && lc.username ? (
              <a
                href={lc.profileUrl}
                target="_blank"
                rel="noreferrer"
                className="studio-chip studio-focus py-0.5 text-[11px] hover:border-[#FFD166] hover:text-[#FFD166]"
              >
                <span>@{lc.username}</span>
                <ExternalLink className="h-2.5 w-2.5" strokeWidth={2.2} />
              </a>
            ) : (
              <span
                className="rounded-full border px-2 py-0.5 font-mono text-[10.5px] font-semibold"
                style={{
                  borderColor: 'rgba(255, 209, 102, 0.32)',
                  backgroundColor: 'rgba(255, 209, 102, 0.08)',
                  color: 'var(--accent-yellow)',
                }}
              >
                Awaiting username
              </span>
            )}
          </div>
          <p className="mt-1.5 font-mono text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {lc.configured
              ? hovered
                ? `${hovered.count} submission${hovered.count === 1 ? '' : 's'} on ${hovered.dateLabel}`
                : `${lc.totalLastYear} submissions · ${lc.totalSolved} solved · streak ${lc.longestStreak}d`
              : 'Ready to sync your real 365-day submission calendar'}
          </p>
        </div>

        {lc.configured && (
          <span
            className="inline-flex items-center gap-1 font-mono text-[10.5px]"
            style={{ color: 'var(--text-muted)' }}
          >
            <RefreshCw className="h-3 w-3" />
            {formatSyncDate(lc.syncedAt)}
          </span>
        )}
      </div>

      {lc.configured && lc.contributions.length > 0 ? (
        <>
          <HeatmapCanvas
            raw={lc.contributions}
            palette={LC_COLORS}
            unitLabel="submission"
            accentColor="#FFD166"
            ariaLabel={`LeetCode submission heatmap for ${lc.username}`}
            compact={compact}
            onHover={setHovered}
          />

          {/* Easy / Medium / Hard breakdown bar */}
          <div className="flex flex-col gap-2 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div style={{ width: `${(lc.easySolved / totalDifficulty) * 100}%`, backgroundColor: '#7CFF6B' }} />
              <div style={{ width: `${(lc.mediumSolved / totalDifficulty) * 100}%`, backgroundColor: '#FFD166' }} />
              <div style={{ width: `${(lc.hardSolved / totalDifficulty) * 100}%`, backgroundColor: '#EF4444' }} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
              <div className="flex items-center gap-3">
                <span style={{ color: '#7CFF6B' }}>Easy <strong className="text-white">{lc.easySolved}</strong></span>
                <span style={{ color: '#FFD166' }}>Med <strong className="text-white">{lc.mediumSolved}</strong></span>
                <span style={{ color: '#EF4444' }}>Hard <strong className="text-white">{lc.hardSolved}</strong></span>
              </div>
              <div className="flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                <span>Less</span>
                {LC_COLORS.map((c) => (
                  <span key={c} className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: c }} aria-hidden="true" />
                ))}
                <span>More</span>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div
          className="studio-panel flex flex-col justify-between gap-3 p-4"
          style={{
            borderColor: 'rgba(255, 209, 102, 0.2)',
            background:
              'linear-gradient(135deg, rgba(22, 29, 43, 0.9), rgba(255, 209, 102, 0.04))',
          }}
        >
          <div className="flex items-start gap-3">
            <Terminal className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-yellow)' }} />
            <div className="min-w-0 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              <p className="font-semibold text-white">Connect your LeetCode handle to populate live stats</p>
              <p className="mt-1" style={{ color: 'var(--text-muted)' }}>
                The sync script <code style={{ color: 'var(--accent-yellow)' }}>scripts/sync-leetcode.mjs</code> is wired and ready. Run it once with your username:
              </p>
              <pre
                className="mt-2 overflow-x-auto rounded-lg border px-3 py-2 font-mono text-[11px]"
                style={{
                  backgroundColor: 'var(--bg-deep)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--accent-lime)',
                }}
              >
                LEETCODE_USERNAME=&lt;handle&gt; npm run sync:leetcode
              </pre>
            </div>
          </div>
          <div className="flex items-center justify-between font-mono text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
            <span>Easy · Medium · Hard breakdown ready</span>
            <div className="flex items-center gap-1">
              {LC_COLORS.map((c) => (
                <span key={c} className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: c }} aria-hidden="true" />
              ))}
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

export function DualActivityHeatmaps({ defaultMode = 'split' }: { defaultMode?: HeatmapMode }) {
  const [mode, setMode] = useState<HeatmapMode>(defaultMode);

  return (
    <section id="heatmaps" className="flex flex-col gap-4" aria-label="GitHub and LeetCode activity heatmaps">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p
            className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em]"
            style={{ color: 'var(--accent-lime)' }}
          >
            Contribution Telemetry
          </p>
          <h2 className="font-marker mt-0.5 text-2xl tracking-tight text-white sm:text-3xl">
            GitHub &amp; LeetCode
          </h2>
        </div>

        {/* Gliding Mode Switcher with Toggle Squash */}
        <GlideTabs<HeatmapMode>
          size="sm"
          value={mode}
          onChange={setMode}
          ariaLabel="Heatmap display mode"
          items={[
            { id: 'split', label: 'Side by side', icon: Columns2, activeColor: '#7CFF6B', activeInk: '#070B13' },
            { id: 'github', label: 'GitHub', icon: GitHubIcon, activeColor: '#7CFF6B', activeInk: '#070B13' },
            { id: 'leetcode', label: 'LeetCode', icon: Code2, activeColor: '#FFD166', activeInk: '#070B13' },
          ]}
        />
      </div>

      {mode === 'split' ? (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <GitHubHeatmapCard compact />
          <LeetCodeHeatmapCard compact />
        </div>
      ) : mode === 'github' ? (
        <GitHubHeatmapCard />
      ) : (
        <LeetCodeHeatmapCard />
      )}
    </section>
  );
}
