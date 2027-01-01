import {
  ArrowUpRight,
  BadgeCheck,
  Briefcase,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  Flame,
  FolderGit2,
  GripHorizontal,
  Layers,
  MapPin,
  MessageSquare,
  Play,
  Send,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { type FormEvent, type RefObject, useMemo, useRef, useState } from 'react';
import githubData from '../data/github-data.json';
import {
  EXPERIENCE,
  PROFILE,
  PROJECTS,
  PROMPT_SUGGESTIONS,
  RESUMES,
  type ProjectRecord,
  type ResumeDocument,
} from '../data/profile';
import { DualActivityHeatmaps } from './ActivityHeatmaps';
import { AskMyBot, type SharedChatState } from './AskMyBot';
import { BotCompanion } from './BotCompanion';
import { InteractiveAvatar } from './InteractiveAvatar';
import { ProjectThumbnail } from './ProjectThumbnail';
import { SkillsSection } from './SkillsSection';
import { GitHubIcon, LinkedInIcon } from './SocialIcons';
import type { PortalView } from './TopBar';
import {
  GlideTabs,
  HoldToConfirmButton,
  LiquidIconButton,
  MagneticButton,
  ProgressButton,
  VelocityDragCard,
} from './ui/TactileUI';

function useStarredProjects() {
  const [starred, setStarred] = useState<Record<string, boolean>>(() => {
    try {
      const raw = window.localStorage.getItem('portfolio-starred-projects');
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const toggleStar = (id: string) => {
    setStarred((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem('portfolio-starred-projects', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  return { starred, toggleStar };
}

const LANG_COLORS = ['#D1FE17', '#38BDF8', '#FFD166', '#8B5CF6', '#8A99AD'];

/* =====================================================================
   1. OVERVIEW VIEW — Hero + AskMyBot Spotlight + Dual Heatmaps + Episodes
   ===================================================================== */

export function OverviewView({
  onOpenResume,
  onSelectView,
  onInspectProject,
  onAskAbout,
}: {
  onOpenResume: (id: ResumeDocument['id']) => void;
  onSelectView: (view: PortalView) => void;
  onInspectProject: (project: ProjectRecord) => void;
  onAskAbout: (prompt?: string) => void;
}) {
  const [episodeOrder, setEpisodeOrder] = useState<ProjectRecord[]>(() => [...PROJECTS]);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const { starred, toggleStar } = useStarredProjects();

  const handleReorder = (id: string, dx: number) => {
    if (Math.abs(dx) < 180) return;
    setEpisodeOrder((prev) => {
      const idx = prev.findIndex((p) => p.id === id);
      if (idx === -1) return prev;
      const shift = dx > 0 ? 1 : -1;
      const target = Math.max(0, Math.min(prev.length - 1, idx + shift));
      if (target === idx) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  return (
    <div className="msg-enter flex flex-col gap-10">
      {/* Above-the-fold Studio Split: Likeness Interactive Avatar + Moving Bot Companion */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[minmax(0,1.42fr)_minmax(0,0.58fr)]">
        {/* Left: Interactive Likeness Avatar + Telemetry Studio Card */}
        <div
          className="studio-card relative flex flex-col justify-between gap-6 p-5 sm:p-7"
          style={{
            background:
              'radial-gradient(circle at 0% 0%, rgba(124,58,237,0.26) 0%, transparent 48%), radial-gradient(circle at 100% 0%, rgba(239,68,68,0.16) 0%, transparent 42%), var(--bg-surface)',
          }}
        >
          <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center">
            <InteractiveAvatar />

            {/* Marker Name + Role */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-hand text-2xl font-semibold text-white/90">Hey, I&apos;m</span>
                <BadgeCheck className="h-4.5 w-4.5 fill-[#7CFF6B] text-[#070B13]" aria-label="Verified" />
              </div>

              <h1 className="font-marker marker-glow -rotate-1 text-4xl leading-none tracking-tight text-white sm:text-5xl">
                CHINMOY
              </h1>
              <div
                className="mt-2 h-1.5 w-32 rounded-full"
                style={{
                  backgroundColor: 'var(--accent-lime)',
                  boxShadow: '0 0 12px rgba(124,255,107,0.65)',
                }}
                aria-hidden="true"
              />

              <p className="mt-3 text-[13.5px] font-bold text-white">
                Full-Stack <span style={{ color: 'var(--accent-lime)' }}>•</span> Backend &amp; APIs{' '}
                <span style={{ color: 'var(--accent-lime)' }}>•</span> Flutter &amp; Android
              </p>
              <p className="mt-1.5 text-[13px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {PROFILE.shortBio}
              </p>
            </div>
          </div>

          {/* Primary Actions + Socials (Magnetic Buttons) */}
          <div className="relative z-10 flex flex-wrap items-center gap-2.5">
            <MagneticButton
              type="button"
              onClick={() => onSelectView('projects')}
              className="pill-btn pill-btn-lime studio-focus px-5 py-2.5 text-[13px]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Projects</span>
            </MagneticButton>
            <MagneticButton
              type="button"
              onClick={() => onOpenResume('fullstack')}
              className="pill-btn pill-btn-dark studio-focus px-4 py-2.5 text-[13px]"
            >
              <span>View CV</span>
              <ArrowUpRight className="h-3.5 w-3.5" style={{ color: 'var(--accent-lime)' }} />
            </MagneticButton>
            <MagneticButton
              type="button"
              onClick={() => onSelectView('activity')}
              className="pill-btn pill-btn-dark studio-focus px-4 py-2.5 text-[13px]"
            >
              <span>Skills &amp; Roles</span>
            </MagneticButton>

            <div className="ml-auto flex items-center gap-2">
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
            </div>
          </div>

          {/* Compact Telemetry + Segmented Language Bar (HONOR homage) */}
          <div className="relative z-10 flex flex-col gap-3 border-t pt-4" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { label: 'Repos', value: String(githubData.publicRepos), icon: FolderGit2 },
                { label: 'Contrib.', value: String(githubData.totalLastYear), icon: Code2 },
                { label: 'Streak', value: `${githubData.longestStreak}d`, icon: Flame },
                { label: 'Prod Apps', value: '2', icon: Layers },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="studio-panel px-3 py-2.5">
                    <div className="flex items-center gap-1.5 font-mono text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
                      <Icon className="h-3 w-3" style={{ color: 'var(--accent-lime)' }} />
                      <span>{stat.label}</span>
                    </div>
                    <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-white">
                      {stat.value}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/10">
                {PROFILE.languages.map((lang, idx) => (
                  <div
                    key={lang.name}
                    className="h-full border-r border-[#0A0D14] last:border-r-0"
                    style={{
                      width: `${lang.percent}%`,
                      backgroundColor: LANG_COLORS[idx % LANG_COLORS.length],
                    }}
                    title={`${lang.name}: ${lang.percent}%`}
                  />
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {PROFILE.languages.map((lang, idx) => (
                  <span key={lang.name} className="inline-flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: LANG_COLORS[idx % LANG_COLORS.length] }}
                    />
                    <span className="text-white/85">{lang.name}</span>
                    <span>{lang.percent}%</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Alive Moving Bot Companion (click to jump into AskMyBot) */}
        <div className="flex min-w-0 flex-col">
          <BotCompanion variant="stage" onOpenBot={(prompt) => onAskAbout(prompt)} />
        </div>
      </section>

      {/* Dual Heatmaps: GitHub + LeetCode side-by-side or tabbed */}
      <DualActivityHeatmaps defaultMode="split" />

      {/* Featured Episodes Preview Strip */}
      <section className="flex flex-col gap-4" aria-labelledby="featured-strip-heading">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--accent-cyan)' }}>
              Featured Episodes · Drag to Reorder
            </p>
            <h2 id="featured-strip-heading" className="font-marker mt-0.5 text-2xl tracking-tight text-white sm:text-3xl">
              Shipped Systems
            </h2>
          </div>

          <MagneticButton
            type="button"
            onClick={() => onSelectView('projects')}
            className="studio-chip studio-chip-interactive studio-focus"
          >
            <span>Open all projects</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </MagneticButton>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {episodeOrder.map((project) => (
            <VelocityDragCard
              key={project.id}
              isDragging={draggingId === project.id}
              onDragStart={() => setDraggingId(project.id)}
              onDragMove={(dx) => handleReorder(project.id, dx)}
              onDragEnd={() => setDraggingId(null)}
              onClick={() => onInspectProject(project)}
              className="studio-card studio-card-hover group/thumb relative flex flex-col overflow-hidden"
            >
              <div className="relative">
                <ProjectThumbnail projectId={project.id} />
                <div className="absolute right-2.5 top-2.5 z-10 flex items-center gap-1.5">
                  <LiquidIconButton
                    kind="star"
                    active={Boolean(starred[project.id])}
                    onToggle={() => toggleStar(project.id)}
                    ariaLabel={starred[project.id] ? `Unstar ${project.name}` : `Star ${project.name}`}
                    className="backdrop-blur-md"
                  />
                </div>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-white">{project.name}</h3>
                  <span className="inline-flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                    <GripHorizontal className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                    <ArrowUpRight className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-lime)' }} />
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {project.tag}
                </p>
                <span
                  className="mt-auto pt-3 font-mono text-[11px] font-semibold"
                  style={{ color: 'var(--accent-lime)' }}
                >
                  {project.metric}
                </span>
              </div>
            </VelocityDragCard>
          ))}
        </div>
      </section>
    </div>
  );
}

/* =====================================================================
   2. PROJECTS VIEW — Dedicated Anime Episodes Showcase Studio
   ===================================================================== */

type ProjectFilter = 'All' | 'Backend' | 'Mobile' | 'AI';

export function ProjectsView({
  onInspectProject,
  onAskAbout,
}: {
  onInspectProject: (project: ProjectRecord) => void;
  onAskAbout: (prompt: string) => void;
}) {
  const [filter, setFilter] = useState<ProjectFilter>('All');
  const { starred, toggleStar } = useStarredProjects();

  const filtered = useMemo(() => {
    if (filter === 'All') return PROJECTS;
    if (filter === 'Backend') return PROJECTS.filter((p) => p.id === 'kairos' || p.id === 'orderup');
    if (filter === 'Mobile') return PROJECTS.filter((p) => p.id === 'irys' || p.id === 'orderup' || p.id === 'kairos');
    return PROJECTS.filter((p) => p.id === 'ixia');
  }, [filter]);

  return (
    <div className="msg-enter flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--accent-lime)' }}>
            Project Studio · 04 Episodes
          </p>
          <h1 className="font-marker marker-glow mt-1 text-4xl tracking-tight text-white sm:text-5xl">
            Featured Missions
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
            Click any episode banner to inspect the full architecture dossier.
          </p>
        </div>

        <GlideTabs<ProjectFilter>
          size="sm"
          value={filter}
          onChange={setFilter}
          ariaLabel="Filter projects by track"
          items={(['All', 'Backend', 'Mobile', 'AI'] as const).map((cat) => ({
            id: cat,
            label: cat,
          }))}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {filtered.map((project) => (
          <article
            key={project.id}
            className="studio-card studio-card-hover group/thumb flex flex-col overflow-hidden"
          >
            <div className="relative">
              <button
                type="button"
                onClick={() => onInspectProject(project)}
                className="studio-focus block w-full cursor-pointer text-left"
              >
                <ProjectThumbnail projectId={project.id} />
              </button>
              <div className="absolute right-3 top-3 z-10">
                <LiquidIconButton
                  kind="bookmark"
                  active={Boolean(starred[project.id])}
                  onToggle={() => toggleStar(project.id)}
                  ariaLabel={starred[project.id] ? `Remove ${project.name} bookmark` : `Bookmark ${project.name}`}
                  className="backdrop-blur-md"
                />
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-2.5">
                <div>
                  <h2 className="text-xl font-extrabold text-white">{project.name}</h2>
                  <p className="mt-0.5 font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                    {project.tag} · {project.language}
                  </p>
                </div>
                <span
                  className="rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums"
                  style={{
                    borderColor: 'rgba(124, 255, 107, 0.3)',
                    backgroundColor: 'rgba(124, 255, 107, 0.08)',
                    color: 'var(--accent-lime)',
                  }}
                >
                  {project.metric}
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {project.oneLiner}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <span key={tech} className="studio-tag">
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-auto flex flex-wrap items-center gap-2.5 border-t pt-4" style={{ marginTop: '1.1rem', borderColor: 'var(--border-subtle)' }}>
                <MagneticButton
                  type="button"
                  onClick={() => onInspectProject(project)}
                  className="pill-btn pill-btn-lime studio-focus flex-1 px-4 py-2.5 text-[13px]"
                >
                  <span>Open Dossier</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.2} />
                </MagneticButton>
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="pill-btn pill-btn-dark studio-focus px-4 py-2.5 text-[13px]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Repo</span>
                </a>
                <button
                  type="button"
                  onClick={() => onAskAbout(project.prompt)}
                  className="pill-btn pill-btn-dark studio-focus px-4 py-2.5 text-[13px]"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>Ask Bot</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/* =====================================================================
   3. ASKMYBOT VIEW — Dedicated Full-Height AI Copilot Workspace
   ===================================================================== */

export function BotView({
  chatState,
  queuedPrompt,
  onQueuedPromptHandled,
  composerRef,
  onOpenResume,
  onTriggerPrompt,
}: {
  chatState: SharedChatState;
  queuedPrompt: { id: number; text: string } | null;
  onQueuedPromptHandled: () => void;
  composerRef: RefObject<HTMLTextAreaElement | null>;
  onOpenResume: (id: ResumeDocument['id']) => void;
  onTriggerPrompt: (prompt: string) => void;
}) {
  return (
    <div className="msg-enter grid grid-cols-1 gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
      {/* Left Prompt Deck Rail */}
      <aside className="studio-card flex h-fit flex-col gap-5 p-5">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--accent-lime)' }}>
            RAG Copilot
          </p>
          <h1 className="font-marker mt-1 text-2xl text-white">AskMyBot</h1>
          <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Grounded on Chinmoy&apos;s resumes, production internship work, and shipped repositories.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Suggested Questions
          </p>
          {PROMPT_SUGGESTIONS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onTriggerPrompt(item.prompt)}
              className="studio-panel studio-focus flex cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:border-[#7CFF6B]/45"
            >
              <span className="min-w-0">
                <span className="block truncate text-xs font-bold text-white">{item.label}</span>
                <span className="block font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  {item.category}
                </span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-lime)' }} />
            </button>
          ))}
        </div>
      </aside>

      {/* Main Full-Height Console */}
      <div className="min-w-0">
        <AskMyBot
          chatState={chatState}
          queuedPrompt={queuedPrompt}
          onQueuedPromptHandled={onQueuedPromptHandled}
          composerRef={composerRef}
          onOpenResume={onOpenResume}
          hideSectionHeading
        />
      </div>
    </div>
  );
}

/* =====================================================================
   4. ACTIVITY VIEW — Dual Heatmaps + Skills Matrix + Experience Quest Log
   ===================================================================== */

export function ActivityView({ onAskAbout }: { onAskAbout: (prompt: string) => void }) {
  return (
    <div className="msg-enter flex flex-col gap-14">
      <DualActivityHeatmaps defaultMode="split" />

      <SkillsSection />

      {/* Experience Quest Log */}
      <section id="experience" aria-labelledby="quest-log-heading">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--accent-cyan)' }}>
              Quest Log
            </p>
            <h2 id="quest-log-heading" className="font-marker mt-1 flex items-center gap-3 text-3xl text-white sm:text-4xl">
              <Briefcase className="h-7 w-7" style={{ color: 'var(--accent-lime)' }} />
              <span>Experience</span>
            </h2>
          </div>
          <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
            Production &amp; lab engineering
          </span>
        </div>

        <ol className="flex flex-col gap-4">
          {EXPERIENCE.map((exp, idx) => (
            <li key={exp.id} className="studio-card studio-card-hover p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: idx === 0 ? 'var(--accent-lime)' : 'var(--accent-purple-light)',
                        boxShadow: idx === 0 ? '0 0 12px rgba(124,255,107,0.7)' : 'none',
                      }}
                    />
                    <h3 className="text-lg font-extrabold text-white">{exp.role}</h3>
                    <span
                      className="rounded-full border px-2.5 py-0.5 font-mono text-[11px]"
                      style={{
                        borderColor: 'rgba(139, 92, 246, 0.35)',
                        backgroundColor: 'rgba(124, 58, 237, 0.12)',
                        color: '#DDD6FE',
                      }}
                    >
                      {exp.company}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {exp.achievement}
                  </p>
                  <ul className="mt-3 flex flex-col gap-1.5 text-[13px]" style={{ color: 'var(--text-muted)' }}>
                    {exp.details.map((d, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: 'var(--accent-lime)' }} />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {exp.stack.map((tech) => (
                      <span key={tech} className="studio-tag">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                  <span className="font-mono text-xs font-semibold tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {exp.period}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAskAbout(exp.prompt)}
                    className="studio-chip studio-chip-interactive studio-focus"
                  >
                    <span>Ask Bot</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

/* =====================================================================
   5. CONTACT VIEW — Direct Message + Copyable Email + Resume Cards
   ===================================================================== */

export function ContactView({ onOpenResume }: { onOpenResume: (id: ResumeDocument['id']) => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sendStatus, setSendStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [statusNote, setStatusNote] = useState('');
  const formRef = useRef<HTMLFormElement | null>(null);

  const sendDirectEmail = async () => {
    if (formRef.current && !formRef.current.reportValidity()) return;
    setSendStatus('sending');
    setStatusNote('Sending your message...');

    const customEndpoint = (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined)?.trim();
    const formspreeUrl = (import.meta.env.VITE_FORMSPREE_URL as string | undefined)?.trim();
    const web3Key = (import.meta.env.VITE_WEB3FORMS_KEY as string | undefined)?.trim();
    const apiBase = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').replace(/\/$/, '');

    try {
      let ok = false;
      let serverMsg = '';

      if (customEndpoint || formspreeUrl) {
        const res = await fetch(customEndpoint || formspreeUrl!, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name: name.trim(), email: email.trim(), message: message.trim() }),
        });
        ok = res.ok;
      } else if (web3Key) {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: web3Key,
            subject: `Portfolio inquiry from ${name.trim()}`,
            from_name: name.trim(),
            email: email.trim(),
            message: message.trim(),
          }),
        });
        const data = (await res.json()) as { success?: boolean; message?: string };
        ok = res.ok && Boolean(data.success);
        serverMsg = data.message || '';
      } else if (apiBase) {
        const res = await fetch(`${apiBase}/api/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name: name.trim(), email: email.trim(), message: message.trim() }),
        });
        const data = (await res.json().catch(() => ({}))) as { detail?: string; ok?: boolean };
        ok = res.ok && Boolean(data.ok);
        serverMsg = data.detail || '';
      }

      if (ok) {
        setSendStatus('sent');
        setStatusNote(`Delivered directly to ${PROFILE.email}.`);
        setName('');
        setEmail('');
        setMessage('');
      } else {
        setSendStatus('error');
        setStatusNote(
          serverMsg ||
            'Direct send needs a key on this host (add VITE_WEB3FORMS_KEY or VITE_FORMSPREE_URL in frontend/.env, or SMTP_USER/SMTP_PASS on askmybot). You can still send instantly below:'
        );
      }
    } catch {
      setSendStatus('error');
      setStatusNote(
        'Direct email backend is currently offline (add VITE_WEB3FORMS_KEY in frontend/.env or configure SMTP on askmybot /api/contact). Use the fallback buttons below:'
      );
    }
  };

  const openMailFallback = () => {
    const subject = encodeURIComponent(
      name.trim() ? `Portfolio inquiry from ${name.trim()}` : 'Opportunity for Chinmoy Senapoti'
    );
    const body = encodeURIComponent(
      `${message.trim()}\n\n—\nFrom: ${name.trim() || 'Visitor'}\nEmail: ${email.trim() || 'N/A'}`
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendDirectEmail();
  };

  return (
    <div className="msg-enter flex flex-col gap-10">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]">
        <div className="flex flex-col items-start">
          <span
            className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider"
            style={{
              borderColor: 'rgba(124, 255, 107, 0.32)',
              backgroundColor: 'rgba(124, 255, 107, 0.08)',
              color: 'var(--accent-lime)',
            }}
          >
            <span className="status-pulse h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--accent-lime)' }} />
            Open for Software Engineering &amp; Mobile Roles
          </span>

          <h1 className="font-marker mt-6 text-4xl leading-[1.08] text-white sm:text-5xl md:text-6xl">
            LET&apos;S BUILD
            <br />
            SOMETHING{' '}
            <span className="lime-outline-pill lime-text-glow mt-1 -rotate-1">DOPE!</span>
          </h1>

          <p className="mt-5 max-w-md text-[15px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Reach out directly for SWE, backend, full-stack, or Flutter/Android roles — or grab a tailored resume below.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <ProgressButton
              label={PROFILE.email}
              busyLabel="Copying email..."
              doneLabel="Copied to clipboard"
              durationMs={480}
              icon={<Copy className="h-3.5 w-3.5" style={{ color: 'var(--accent-lime)' }} />}
              className="pill-btn pill-btn-dark studio-focus px-4 py-3 font-mono text-xs sm:text-sm"
              onAction={async () => {
                try {
                  await navigator.clipboard.writeText(PROFILE.email);
                } catch {
                  window.location.href = `mailto:${PROFILE.email}`;
                }
              }}
            />

            <span className="inline-flex items-center gap-2 rounded-2xl border px-4 py-3 font-mono text-xs" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
              <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--accent-cyan)' }} />
              {PROFILE.location}
            </span>
          </div>

          {/* Resume Quick Cards */}
          <div className="mt-7 grid w-full max-w-lg grid-cols-1 gap-3 sm:grid-cols-2">
            {RESUMES.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => onOpenResume(doc.id)}
                className="studio-card studio-card-hover studio-focus flex cursor-pointer items-start gap-3 p-4 text-left"
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: 'rgba(124, 58, 237, 0.16)',
                    color: 'var(--accent-purple-light)',
                  }}
                >
                  <FileText className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-white">{doc.shortLabel}</span>
                  <span className="mt-0.5 block line-clamp-2 font-mono text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
                    {doc.subtitle}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer" className="pill-btn pill-btn-dark studio-focus px-4 py-2.5 text-xs">
              <GitHubIcon className="h-3.5 w-3.5" style={{ color: 'var(--accent-lime)' }} />
              <span>GitHub</span>
            </a>
            <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer" className="pill-btn pill-btn-dark studio-focus px-4 py-2.5 text-xs">
              <LinkedInIcon className="h-3.5 w-3.5" style={{ color: 'var(--accent-cyan)' }} />
              <span>LinkedIn</span>
            </a>
          </div>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} className="studio-card p-6 sm:p-8">
          <h2 className="text-lg font-extrabold text-white">Send Direct Message</h2>
          <p className="mt-1 font-mono text-xs" style={{ color: 'var(--accent-lime)' }}>
            Sends straight from this portal to {PROFILE.email} (no Gmail redirect)
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Your Name *
              </span>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Alex Vance" className="studio-input h-11 px-4 text-sm" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Your Email *
              </span>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="alex@company.com" className="studio-input h-11 px-4 text-sm" />
            </label>
          </div>

          <label className="mt-4 flex flex-col gap-1.5">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Message *
            </span>
            <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Hello Chinmoy, I saw your portfolio and wanted to discuss..." className="studio-input resize-none px-4 py-3 text-sm" />
          </label>

          <HoldToConfirmButton
            holdMs={760}
            tone="lime"
            idleLabel={sendStatus === 'sending' ? 'Sending...' : 'Hold to Send Direct Message'}
            holdingLabel="Keep holding to send..."
            confirmedLabel={sendStatus === 'error' ? 'Retry' : 'Dispatched'}
            icon={<Send className="h-4 w-4" strokeWidth={2.2} />}
            className="mt-5 w-full py-3.5"
            onConfirm={() => {
              void sendDirectEmail();
            }}
          />

          {statusNote && (
            <div
              role="status"
              className="mt-3 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 font-mono text-xs"
              style={{
                borderColor:
                  sendStatus === 'sent'
                    ? 'rgba(124,255,107,0.4)'
                    : sendStatus === 'error'
                      ? 'rgba(239,68,68,0.4)'
                      : 'var(--border-subtle)',
                backgroundColor:
                  sendStatus === 'sent'
                    ? 'rgba(124,255,107,0.08)'
                    : sendStatus === 'error'
                      ? 'rgba(239,68,68,0.08)'
                      : 'var(--bg-surface-2)',
                color:
                  sendStatus === 'sent'
                    ? 'var(--accent-lime)'
                    : sendStatus === 'error'
                      ? '#FCA5A5'
                      : 'var(--text-secondary)',
              }}
            >
              {sendStatus === 'sent' ? (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              ) : sendStatus === 'error' ? (
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              ) : null}
              <span>{statusNote}</span>
            </div>
          )}

          {sendStatus === 'error' && (
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={openMailFallback}
                className="pill-btn pill-btn-dark studio-focus px-4 py-2 font-mono text-xs"
              >
                Open in Mail App
              </button>
              <button
                type="button"
                onClick={() => void navigator.clipboard.writeText(`${name}\n${email}\n\n${message}`)}
                className="pill-btn pill-btn-dark studio-focus px-4 py-2 font-mono text-xs"
              >
                Copy Message
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
