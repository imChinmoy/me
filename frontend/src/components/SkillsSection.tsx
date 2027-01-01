import {
  Blocks,
  Box,
  Cpu,
  Database,
  Flame,
  GitBranch,
  Globe,
  KeyRound,
  Layers,
  Radio,
  Server,
  ShieldCheck,
  Smartphone,
  Terminal,
  TestTube2,
  Workflow,
  Wrench,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { GlideTabs } from './ui/TactileUI';

type SkillCategory = 'All' | 'Languages' | 'Backend' | 'Frontend' | 'Mobile' | 'Data & Tools';

interface SkillTile {
  name: string;
  category: Exclude<SkillCategory, 'All'>;
  short: string;
  tint: string;
  border: string;
  accent: string;
  detail: string;
  icon: typeof CodeIcon;
}

const CodeIcon = Terminal;

const SKILL_TILES: SkillTile[] = [
  { name: 'TypeScript', category: 'Languages', short: 'TS', tint: 'rgba(56,189,248,0.1)', border: 'rgba(56,189,248,0.32)', accent: '#38BDF8', detail: 'Primary language across Kairos API gateway, Ixia 12-pkg monorepo, and React apps.', icon: Terminal },
  { name: 'JavaScript', category: 'Languages', short: 'JS', tint: 'rgba(255,209,102,0.1)', border: 'rgba(255,209,102,0.32)', accent: '#FFD166', detail: 'Modern ESNext runtime tooling, Node.js services, and interactive UI workflows.', icon: Zap },
  { name: 'Dart', category: 'Languages', short: 'DT', tint: 'rgba(0,180,171,0.12)', border: 'rgba(0,180,171,0.34)', accent: '#2DD4BF', detail: 'Top GitHub language (33% of repos) powering Flutter production apps.', icon: Layers },
  { name: 'Kotlin', category: 'Languages', short: 'KT', tint: 'rgba(139,92,246,0.12)', border: 'rgba(139,92,246,0.34)', accent: '#A78BFA', detail: '98 Kotlin files in Irys native Android offline BLE messenger.', icon: Smartphone },
  { name: 'Python', category: 'Languages', short: 'PY', tint: 'rgba(56,189,248,0.1)', border: 'rgba(56,189,248,0.3)', accent: '#38BDF8', detail: 'Powers AskMyBot FastAPI + Qdrant RAG backend and scripting.', icon: Cpu },
  { name: 'SQL', category: 'Languages', short: 'SQL', tint: 'rgba(124,255,107,0.08)', border: 'rgba(124,255,107,0.28)', accent: '#7CFF6B', detail: 'Relational schemas, indexing, and PostgreSQL query design.', icon: Database },
  { name: 'Node.js', category: 'Backend', short: 'NO', tint: 'rgba(124,255,107,0.09)', border: 'rgba(124,255,107,0.32)', accent: '#7CFF6B', detail: 'REST APIs, Socket.IO real-time hubs, and Express gateways.', icon: Server },
  { name: 'Express.js', category: 'Backend', short: 'EX', tint: 'rgba(244,247,245,0.06)', border: 'rgba(255,255,255,0.18)', accent: '#F4F7F5', detail: '28 endpoints in Kairos and 25 endpoints in OrderUp with middleware stacks.', icon: Workflow },
  { name: 'JWT & RBAC', category: 'Backend', short: 'AUTH', tint: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', accent: '#F87171', detail: 'Access/refresh rotation, role-based routes, Zod validation, and audit logs.', icon: KeyRound },
  { name: 'Socket.IO / SSE', category: 'Backend', short: 'RT', tint: 'rgba(255,209,102,0.1)', border: 'rgba(255,209,102,0.3)', accent: '#FFD166', detail: 'Real-time order state tracking and live production event channels.', icon: Radio },
  { name: 'React', category: 'Frontend', short: 'RE', tint: 'rgba(56,189,248,0.1)', border: 'rgba(56,189,248,0.32)', accent: '#38BDF8', detail: 'Component systems, hooks, GSAP motion, and responsive UI.', icon: Globe },
  { name: 'Next.js', category: 'Frontend', short: 'NX', tint: 'rgba(244,247,245,0.06)', border: 'rgba(255,255,255,0.2)', accent: '#F4F7F5', detail: 'App Router, SSR/SSG patterns, and full-stack TypeScript delivery.', icon: Blocks },
  { name: 'Tailwind CSS', category: 'Frontend', short: 'TW', tint: 'rgba(56,189,248,0.1)', border: 'rgba(56,189,248,0.3)', accent: '#38BDF8', detail: 'Design token architectures and crisp responsive dark-studio layouts.', icon: Layers },
  { name: 'Flutter', category: 'Mobile', short: 'FL', tint: 'rgba(56,189,248,0.12)', border: 'rgba(56,189,248,0.35)', accent: '#38BDF8', detail: '2 production apps at Nirvighna Services plus Kairos & OrderUp clients.', icon: Smartphone },
  { name: 'Riverpod', category: 'Mobile', short: 'RP', tint: 'rgba(139,92,246,0.12)', border: 'rgba(139,92,246,0.32)', accent: '#A78BFA', detail: 'Migrated production app from Provider to Riverpod 2.x cleanly.', icon: Box },
  { name: 'Jetpack Compose', category: 'Mobile', short: 'JC', tint: 'rgba(124,255,107,0.09)', border: 'rgba(124,255,107,0.3)', accent: '#7CFF6B', detail: 'Native Android MVVM + Hilt + Room UI across 9 modules in Irys.', icon: ShieldCheck },
  { name: 'MongoDB', category: 'Data & Tools', short: 'MG', tint: 'rgba(124,255,107,0.1)', border: 'rgba(124,255,107,0.32)', accent: '#7CFF6B', detail: '9 Mongoose collections with idempotency keys in Kairos.', icon: Database },
  { name: 'PostgreSQL', category: 'Data & Tools', short: 'PG', tint: 'rgba(56,189,248,0.1)', border: 'rgba(56,189,248,0.3)', accent: '#38BDF8', detail: 'Structured relational modeling and transactional backend storage.', icon: Database },
  { name: 'Firebase', category: 'Data & Tools', short: 'FB', tint: 'rgba(255,209,102,0.11)', border: 'rgba(255,209,102,0.34)', accent: '#FFD166', detail: 'FCM push notifications, Analytics, and Crashlytics across 15+ screens.', icon: Flame },
  { name: 'Docker & CI/CD', category: 'Data & Tools', short: 'DK', tint: 'rgba(56,189,248,0.1)', border: 'rgba(56,189,248,0.3)', accent: '#38BDF8', detail: 'Containerized services and daily GitHub Actions automation.', icon: Wrench },
  { name: 'Vitest & Jest', category: 'Data & Tools', short: 'QA', tint: 'rgba(139,92,246,0.11)', border: 'rgba(139,92,246,0.32)', accent: '#A78BFA', detail: '40 Vitest files (Ixia), 35 unit tests (Irys), and 17 Jest/Supertest suites (Kairos).', icon: TestTube2 },
  { name: 'Git & GitHub', category: 'Data & Tools', short: 'GIT', tint: 'rgba(239,68,68,0.09)', border: 'rgba(239,68,68,0.3)', accent: '#F87171', detail: '31 public repos, hackathon release workflows, and automated syncing.', icon: GitBranch },
];

const CATEGORIES: SkillCategory[] = [
  'All',
  'Languages',
  'Backend',
  'Frontend',
  'Mobile',
  'Data & Tools',
];

export function SkillsSection() {
  const [category, setCategory] = useState<SkillCategory>('All');
  const [selectedName, setSelectedName] = useState<string>('TypeScript');

  const visible = useMemo(
    () => (category === 'All' ? SKILL_TILES : SKILL_TILES.filter((s) => s.category === category)),
    [category]
  );

  const activeSkill =
    visible.find((s) => s.name === selectedName) ?? visible[0] ?? SKILL_TILES[0];

  return (
    <section id="skills" className="scroll-mt-24" aria-labelledby="skills-heading">
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p
            className="font-mono text-xs font-semibold uppercase tracking-[0.14em]"
            style={{ color: 'var(--accent-purple-light)' }}
          >
            Loadout &amp; Stack
          </p>
          <h2
            id="skills-heading"
            className="font-marker marker-glow mt-1 text-3xl tracking-tight text-white sm:text-4xl"
          >
            Skills &amp; Arsenal
          </h2>
        </div>

        {/* Gliding Category Filter Pills with Squash */}
        <GlideTabs<SkillCategory>
          size="sm"
          value={category}
          onChange={setCategory}
          ariaLabel="Filter skills by category"
          items={CATEGORIES.map((cat) => ({ id: cat, label: cat }))}
        />
      </div>

      {/* 6-column color-tinted neon icon tile grid (sdcreations.co.in signature) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {visible.map((skill) => {
          const isSelected = activeSkill.name === skill.name;
          const Icon = skill.icon;
          return (
            <button
              key={skill.name}
              type="button"
              onClick={() => setSelectedName(skill.name)}
              onMouseEnter={() => setSelectedName(skill.name)}
              className="studio-focus group flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl border px-3 py-5 text-center transition-all duration-200 hover:-translate-y-0.5"
              style={{
                backgroundColor: isSelected ? 'rgba(124, 255, 107, 0.1)' : skill.tint,
                borderColor: isSelected ? 'var(--accent-lime)' : skill.border,
                boxShadow: isSelected ? '0 0 22px rgba(124, 255, 107, 0.22)' : 'none',
              }}
            >
              <span
                className="flex h-11 w-11 items-center justify-center rounded-xl border"
                style={{
                  backgroundColor: 'rgba(10, 13, 20, 0.72)',
                  borderColor: isSelected ? 'var(--accent-lime)' : skill.border,
                  color: isSelected ? 'var(--accent-lime)' : skill.accent,
                }}
              >
                <Icon className="h-5 w-5" strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <div className="truncate text-[13px] font-bold text-white">{skill.name}</div>
                <div
                  className="mt-0.5 font-mono text-[10.5px]"
                  style={{ color: isSelected ? 'var(--accent-lime)' : 'var(--text-muted)' }}
                >
                  {skill.category}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Active Skill HUD Readout */}
      <div
        className="studio-card mt-5 flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'rgba(124, 255, 107, 0.24)',
        }}
      >
        <div className="flex items-start gap-3 sm:items-center">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-extrabold"
            style={{
              backgroundColor: 'var(--accent-lime)',
              color: '#070B13',
            }}
          >
            {activeSkill.short}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-white">{activeSkill.name}</span>
              <span className="font-mono text-[11px]" style={{ color: 'var(--accent-lime)' }}>
                Category: {activeSkill.category}
              </span>
            </div>
            <p className="mt-0.5 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              {activeSkill.detail}
            </p>
          </div>
        </div>
        <span
          className="shrink-0 font-mono text-[11px]"
          style={{ color: 'var(--text-muted)' }}
        >
          Hover or tap any tile
        </span>
      </div>
    </section>
  );
}
