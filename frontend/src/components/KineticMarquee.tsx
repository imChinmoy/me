const ITEMS = [
  'Full-Stack & Backend',
  'FastAPI + Qdrant RAG',
  'Flutter & Android',
  'TypeScript · Node.js',
  'Offline-First Systems',
  '2 Production Apps',
  'Open to Roles · 2026',
];

export function KineticMarquee() {
  const repeated = [...ITEMS, ...ITEMS];

  return (
    <div
      className="marquee-wrap relative overflow-hidden border-y py-3"
      style={{
        backgroundColor: 'rgba(17, 22, 34, 0.85)',
        borderColor: 'var(--border-subtle)',
      }}
      aria-hidden="true"
    >
      <div className="marquee-track items-center gap-8 pr-8 font-mono text-xs font-semibold uppercase tracking-[0.12em]">
        {repeated.map((label, idx) => (
          <span
            key={`${label}-${idx}`}
            className="inline-flex shrink-0 items-center gap-8 whitespace-nowrap"
            style={{ color: idx % 2 === 0 ? 'var(--text-primary)' : 'var(--accent-lime)' }}
          >
            <span>{label}</span>
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor:
                  idx % 3 === 0
                    ? 'var(--accent-lime)'
                    : idx % 3 === 1
                      ? 'var(--accent-purple-light)'
                      : 'var(--accent-cyan)',
              }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}
