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
      className="marquee-wrap -mx-1 overflow-hidden rounded-full border-2 py-2.5"
      style={{
        backgroundColor: 'var(--accent-primary)',
        borderColor: 'var(--border-ink)',
        color: 'var(--accent-primary-ink)',
        boxShadow: 'var(--shadow-sm)',
        transform: 'rotate(-0.6deg)',
      }}
      aria-hidden="true"
    >
      <div className="marquee-track items-center gap-6 pr-6 font-mono text-xs font-bold uppercase tracking-wide">
        {repeated.map((label, idx) => (
          <span key={`${label}-${idx}`} className="inline-flex shrink-0 items-center gap-6 whitespace-nowrap">
            <span>{label}</span>
            <span
              className="h-2 w-2 rounded-full border-[1.5px]"
              style={{
                backgroundColor: 'var(--accent-secondary)',
                borderColor: 'var(--border-ink)',
              }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}
