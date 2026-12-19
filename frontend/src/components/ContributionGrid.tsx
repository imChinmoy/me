import { ExternalLink, RefreshCw } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import githubData from '../data/github-data.json';
import { fadeUp, useGSAP } from '../lib/motion';

interface DayCell {
  date: string;
  dateLabel: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function ContributionGrid() {
  const [hovered, setHovered] = useState<DayCell | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;
      fadeUp(sectionRef.current, { y: 24, trigger: sectionRef.current, start: 'top 88%' });
    },
    { scope: sectionRef }
  );

  const { columns, monthLabels, syncedLabel } = useMemo(() => {
    const raw = githubData.contributions ?? [];
    if (raw.length === 0) {
      return { columns: [] as (DayCell | null)[][], monthLabels: [] as string[], syncedLabel: 'N/A' };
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

    // Align first column to Sunday like GitHub's native heatmap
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

    const syncedDt = new Date(githubData.syncedAt);
    const syncedStr = Number.isNaN(syncedDt.getTime())
      ? 'synced'
      : syncedDt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    return { columns: weeks, monthLabels: labels, syncedLabel: syncedStr };
  }, []);

  const levelColorVar = (level: 0 | 1 | 2 | 3 | 4) => `var(--contrib-${level})`;

  return (
    <section
      ref={sectionRef}
      id="github-activity"
      className="brutal-card-quiet p-4 sm:p-5"
      aria-labelledby="github-heatmap-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="github-heatmap-heading"
              className="text-[15px] font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              GitHub activity
            </h2>
            <a
              href={githubData.profileUrl}
              target="_blank"
              rel="noreferrer"
              className="brutal-focus inline-flex items-center gap-1 rounded-[4px] border-[1.5px] px-2 py-0.5 font-mono text-xs hover:underline"
              style={{
                backgroundColor: 'var(--bg-inset)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <span>@{githubData.username}</span>
              <ExternalLink className="h-3 w-3" strokeWidth={2} />
            </a>
          </div>
          <p className="mt-1 font-mono text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {hovered
              ? `${hovered.count} contribution${hovered.count === 1 ? '' : 's'} on ${hovered.dateLabel}`
              : `${githubData.totalLastYear} contributions (last year) · longest streak ${githubData.longestStreak}d`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span
            className="inline-flex items-center gap-1 font-mono text-xs"
            style={{ color: 'var(--text-muted)' }}
            title="Updated daily via .github/workflows/sync-github.yml"
          >
            <RefreshCw className="h-3 w-3" strokeWidth={2} />
            <span>CI synced · {syncedLabel}</span>
          </span>

          <div
            className="flex items-center gap-1 font-mono text-xs"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>Less</span>
            {([0, 1, 2, 3, 4] as const).map((lvl) => (
              <span
                key={lvl}
                className="h-2.5 w-2.5 rounded-[2px] border"
                style={{
                  backgroundColor: levelColorVar(lvl),
                  borderColor: 'var(--border-subtle)',
                }}
                aria-hidden="true"
              />
            ))}
            <span>More</span>
          </div>
        </div>
      </div>

      <div className="custom-scroll mt-3.5 overflow-x-auto pb-1">
        <div className="inline-block min-w-max">
          {/* Month axis */}
          <div className="mb-1.5 grid grid-flow-col gap-[3px]">
            {monthLabels.map((label, idx) => (
              <span
                key={idx}
                className="w-[11px] font-mono text-xs leading-none"
                style={{ color: 'var(--text-muted)' }}
              >
                {label}
              </span>
            ))}
          </div>

          {/* 53-week GitHub matrix */}
          <div
            className="grid grid-flow-col gap-[3px]"
            onMouseLeave={() => setHovered(null)}
            role="img"
            aria-label={`GitHub contribution heatmap for ${githubData.username}`}
          >
            {columns.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-[3px]">
                {week.map((day, dIdx) =>
                  day ? (
                    <button
                      key={day.date}
                      type="button"
                      onMouseEnter={() => setHovered(day)}
                      onFocus={() => setHovered(day)}
                      aria-label={`${day.count} contributions on ${day.dateLabel}`}
                      className="h-[11px] w-[11px] cursor-pointer rounded-[2px] border transition-transform hover:scale-125 focus-visible:outline-2 focus-visible:outline-offset-1"
                      style={{
                        backgroundColor: levelColorVar(day.level),
                        borderColor:
                          hovered?.date === day.date
                            ? 'var(--border-ink)'
                            : 'var(--border-subtle)',
                      }}
                    />
                  ) : (
                    <span key={`empty-${wIdx}-${dIdx}`} className="h-[11px] w-[11px]" />
                  )
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
