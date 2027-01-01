import githubData from '../data/github-data.json';
import leetcodeData from '../data/leetcode-data.json';
import {
  EXPERIENCE,
  PROFILE,
  PROJECTS,
  SKILLS_KNOWLEDGE,
} from '../data/profile';

export interface SourceCitation {
  id: string;
  label: string;
  section: 'Resume · Full-Stack' | 'Resume · Mobile' | 'Experience' | 'Projects' | 'Skills' | 'Profile';
  snippet: string;
  score: number;
}

export interface PipelineStep {
  id: 'query' | 'retrieve' | 'model' | 'cite';
  label: string;
  detail: string;
}

export interface BackendHealth {
  ok: boolean;
  groqConfigured: boolean;
  qdrantConnected: boolean;
  collectionPoints: number;
  model: string;
  embeddingModel: string;
}

export interface ChatResponsePayload {
  answer: string;
  sources: SourceCitation[];
  pipeline: PipelineStep[];
  mode: 'live-fastapi' | 'demo-rag';
  latencyMs: number;
  retrievalBackend?: string;
  model?: string;
}

export interface ChatMessageRecord {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sources?: SourceCitation[];
  mode?: 'live-fastapi' | 'demo-rag';
  latencyMs?: number;
}

const API_BASE_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export const API_CONTRACT_EXAMPLE = {
  endpoint: 'POST /api/chat',
  request: {
    message: 'Break down the Kairos project in detail.',
    history: [{ role: 'user', content: '...' }],
    top_k: 4,
  },
  response: {
    answer: 'Grounded answer from Qdrant Hybrid RAG + Groq...',
    sources: [
      {
        id: 'src-kairos',
        label: 'projects.md · Kairos',
        section: 'Projects',
        snippet: '28 REST endpoints, JWT + RBAC, 9 MongoDB collections, offline Hive sync...',
        score: 0.96,
      },
    ],
    mode: 'live-fastapi',
    latency_ms: 390,
    retrieval_backend: 'qdrant-hybrid',
    model: 'openai/gpt-oss-120b',
  },
};

function buildPipeline(
  mode: 'live-fastapi' | 'demo-rag',
  sourceCount: number,
  retrievalBackend?: string,
  model?: string
): PipelineStep[] {
  const isQdrant = retrievalBackend === 'qdrant-hybrid';
  return [
    { id: 'query', label: 'Query Parse', detail: 'Intent + format rules' },
    {
      id: 'retrieve',
      label: isQdrant ? 'Qdrant Hybrid RAG' : mode === 'live-fastapi' ? 'Lexical RAG' : 'Local RAG Engine',
      detail: `${sourceCount} grounded chunk${sourceCount === 1 ? '' : 's'}`,
    },
    {
      id: 'model',
      label: mode === 'live-fastapi' ? 'Groq LLM' : 'Role-Fit Evaluator',
      detail: model || (mode === 'live-fastapi' ? 'openai/gpt-oss-120b' : 'In-browser fallback'),
    },
    { id: 'cite', label: 'Citations', detail: 'Verified profile refs' },
  ];
}

export async function checkBackendHealth(): Promise<BackendHealth | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      status?: string;
      groq_configured?: boolean;
      qdrant_connected?: boolean;
      collection_points?: number;
      model?: string;
      embedding_model?: string;
    };
    if (data.status !== 'ok') return null;
    return {
      ok: true,
      groqConfigured: Boolean(data.groq_configured),
      qdrantConnected: Boolean(data.qdrant_connected),
      collectionPoints: Number(data.collection_points ?? 0),
      model: data.model ?? 'openai/gpt-oss-120b',
      embeddingModel: data.embedding_model ?? 'BAAI/bge-small-en-v1.5',
    };
  } catch {
    return null;
  }
}

function nowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function createMessageId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getInitialBotMessage(): ChatMessageRecord {
  return {
    id: 'welcome-msg',
    role: 'assistant',
    content:
      "Ask me about Chinmoy's projects, internship, LeetCode/GitHub stats, or test me with role-fit questions like \"is he qualified for a system engineer role? yes or no only\".",
    timestamp: nowTime(),
    mode: 'demo-rag',
    latencyMs: 0,
  };
}

interface RoleFitRule {
  label: string;
  terms: string[];
  qualified: 'yes' | 'partial' | 'no';
  reasons: string[];
  source: SourceCitation;
}

const ROLE_FIT_RULES: RoleFitRule[] = [
  {
    label: 'System Engineer / Systems Engineer',
    terms: ['system engineer', 'systems engineer', 'system design', 'systems dev', 'platform engineer'],
    qualified: 'yes',
    reasons: [
      'Designed offline-first architectures with idempotent sync queues (Kairos — 28 REST APIs, JWT/RBAC, Zod, rate limiting, audit logs).',
      'Built low-level offline BLE GATT networking on Android (Irys — 4-characteristic service, 24h TTL, 35 unit tests).',
      'Architected a 12-package pnpm monorepo AI coding agent with AbortSignal safety and secret filtering (Ixia — 40 Vitest files).',
    ],
    source: {
      id: 'src-fit-systems',
      label: 'projects/architecture-summary.md',
      section: 'Projects',
      snippet: 'Kairos (API gateway + idempotency), Irys (BLE GATT), Ixia (12-pkg monorepo), System Design & DSA fundamentals.',
      score: 0.96,
    },
  },
  {
    label: 'Backend Engineer',
    terms: ['backend', 'back end', 'back-end', 'api developer', 'node developer', 'server'],
    qualified: 'yes',
    reasons: [
      'Integrated 60+ production REST endpoints plus SSE/FCM real-time channels and idempotent Razorpay payments at Nirvighna Services.',
      'Built Node.js/TypeScript/Express gateways with JWT rotation, RBAC, Zod validation, MongoDB, PostgreSQL, Redis, and Socket.IO.',
      'Verified auth and API routes with Jest + Supertest (17 test cases) and OpenAPI/Swagger docs.',
    ],
    source: {
      id: 'src-fit-backend',
      label: 'resumes/fullstack.pdf',
      section: 'Resume · Full-Stack',
      snippet: 'Node.js, Express, TypeScript, REST APIs, JWT/RBAC, Socket.IO, SSE, MongoDB, PostgreSQL, Redis.',
      score: 0.97,
    },
  },
  {
    label: 'Full-Stack Engineer / Software Engineer (SWE / SDE)',
    terms: [
      'full stack',
      'full-stack',
      'fullstack',
      'software engineer',
      'software developer',
      'swe',
      'sde',
      'web developer',
      'product engineer',
      'intern',
      'junior',
      'entry level',
      'fresher',
    ],
    qualified: 'yes',
    reasons: [
      'Shipped 2 production apps during internship at Nirvighna Services plus 4 complete end-to-end projects.',
      'Full web + API + mobile fluency: React, Next.js, TypeScript, Node.js, PostgreSQL, MongoDB, Flutter, Kotlin.',
      `Consistent shipping track record: ${githubData.publicRepos} public repos, ${githubData.totalLastYear} GitHub contributions, and ${leetcodeData.totalSolved} LeetCode problems solved.`,
    ],
    source: {
      id: 'src-fit-swe',
      label: 'resumes/fullstack.pdf · Overview',
      section: 'Profile',
      snippet: '2 production apps, 4 shipped projects, B.Tech CS @ AKGEC ’28.',
      score: 0.98,
    },
  },
  {
    label: 'Mobile / Flutter / Android Engineer',
    terms: ['mobile', 'flutter', 'android', 'dart', 'kotlin', 'compose', 'app developer'],
    qualified: 'yes',
    reasons: [
      'Production Flutter experience across KaamDhanda and KaamDhanda Partner (migrated Provider → Riverpod 2.x, 15+ screens, Maps, Razorpay, Crashlytics).',
      'Built OrderUp (11-module, 115-Dart-file Flutter app) and Kairos (offline Hive replay queue).',
      'Native Android mastery in Irys: 98 Kotlin files, Jetpack Compose, MVVM, Hilt DI, Room, and BLE GATT.',
    ],
    source: {
      id: 'src-fit-mobile',
      label: 'resumes/mobile.pdf',
      section: 'Resume · Mobile',
      snippet: 'Flutter, Dart, Riverpod, Kotlin, Jetpack Compose, Hilt, Room, BLE, Firebase.',
      score: 0.98,
    },
  },
  {
    label: 'Frontend Engineer',
    terms: ['frontend', 'front end', 'front-end', 'react developer', 'ui engineer', 'ui developer'],
    qualified: 'yes',
    reasons: [
      'Strong React, Next.js, TypeScript, Tailwind CSS, and GSAP motion engineering experience.',
      'Built responsive, multi-view interactive interfaces (including this studio portal and AskMyBot console).',
    ],
    source: {
      id: 'src-fit-fe',
      label: 'resumes/fullstack.pdf · Frontend',
      section: 'Skills',
      snippet: 'React, Next.js, HTML5, CSS3, Tailwind CSS, TypeScript.',
      score: 0.92,
    },
  },
  {
    label: 'AI / LLM Application Engineer',
    terms: ['ai engineer', 'llm', 'rag', 'agent', 'genai', 'gen ai', 'prompt engineer'],
    qualified: 'yes',
    reasons: [
      'Built Ixia — a 12-package terminal AI coding agent streaming from Groq with tool schemas, AbortSignal cancellation, and secret filtering.',
      'Built AskMyBot — a FastAPI + Qdrant Hybrid RAG backend with grounded source citations and LoRA fine-tuning pipeline.',
    ],
    source: {
      id: 'src-fit-ai',
      label: 'projects/ixia+askmybot.md',
      section: 'Projects',
      snippet: 'Ixia (12-package terminal AI agent, 40 Vitest files) + AskMyBot (FastAPI + Qdrant RAG).',
      score: 0.94,
    },
  },
  {
    label: 'DevOps / SRE / Cloud Infrastructure',
    terms: ['devops', 'sre', 'site reliability', 'kubernetes', 'k8s', 'terraform', 'aws architect', 'infra'],
    qualified: 'partial',
    reasons: [
      'Has practical Docker, GitHub Actions CI/CD, rate limiting, logging, and automated testing experience.',
      'Does not list production Kubernetes, Terraform, or multi-region AWS/GCP SRE ownership yet — best suited as junior/backend with DevOps exposure.',
    ],
    source: {
      id: 'src-fit-devops',
      label: 'resumes/fullstack.pdf · Tools',
      section: 'Skills',
      snippet: 'Git, GitHub Actions, Docker, CI/CD, Jest, Vitest.',
      score: 0.85,
    },
  },
  {
    label: 'ML Research Scientist / Data Scientist',
    terms: ['data scientist', 'ml researcher', 'deep learning researcher', 'computer vision', 'pytorch'],
    qualified: 'no',
    reasons: [
      'Chinmoy builds applied AI/LLM tooling (Ixia, FastAPI + Qdrant RAG) rather than training foundation models or conducting ML research.',
    ],
    source: {
      id: 'src-fit-ml',
      label: 'resumes/fullstack.pdf · Scope',
      section: 'Profile',
      snippet: 'Applied AI engineering (RAG & terminal agents), not academic ML research.',
      score: 0.82,
    },
  },
  {
    label: 'Non-Software / Unrelated Role',
    terms: [
      'doctor',
      'surgeon',
      'nurse',
      'civil engineer',
      'mechanical engineer',
      'electrical engineer',
      'accountant',
      'ca ',
      'lawyer',
      'pilot',
      'chef',
      'teacher',
      'sales',
      'marketing',
      'hr ',
      'recruiter',
      'ios swift',
      'swift developer',
      'embedded firmware',
      'rust kernel',
      'c kernel',
    ],
    qualified: 'no',
    reasons: [
      'Outside Chinmoy’s software engineering background (Full-Stack, Backend, Flutter/Android, and applied AI tooling).',
    ],
    source: {
      id: 'src-fit-no',
      label: 'profile/scope.md',
      section: 'Profile',
      snippet: 'B.Tech CS @ AKGEC ’28 — Full-Stack, Backend, Mobile, and AI tooling.',
      score: 0.9,
    },
  },
];

function isYesNoOnlyConstraint(q: string): boolean {
  return (
    /yes\s*(or|\/)\s*no\s*(only|just)?/i.test(q) ||
    /only\s*yes\s*(or|\/)\s*no/i.test(q) ||
    /answer\s*(in|with)?\s*(one word|yes or no|y\/n)/i.test(q) ||
    /\by\/n\b/i.test(q)
  );
}

function isQualificationQuestion(q: string): boolean {
  return (
    /(qualified|good fit|suitable|eligible|hire|ready for|right for|fit for|capable|can he|should we|would he|recommend|match for|good at)/i.test(
      q
    ) || isYesNoOnlyConstraint(q)
  );
}

function evaluateRoleFit(rawQuery: string): { answer: string; sources: SourceCitation[] } | null {
  const q = rawQuery.toLowerCase();
  if (!isQualificationQuestion(q)) return null;

  const yesNoOnly = isYesNoOnlyConstraint(q);
  const shortOnly = /\b(short|brief|tldr|tl;dr|concise|one line|1 line|quick)\b/i.test(q);

  for (const rule of ROLE_FIT_RULES) {
    if (rule.terms.some((t) => q.includes(t))) {
      const verdict =
        rule.qualified === 'yes' ? 'Yes' : rule.qualified === 'no' ? 'No' : 'Partially';

      if (yesNoOnly) {
        return {
          answer: verdict === 'Partially' ? 'Partially (strong foundation, limited infra depth).' : verdict,
          sources: [rule.source],
        };
      }

      if (shortOnly) {
        return {
          answer: `${verdict} — ${rule.reasons[0]}`,
          sources: [rule.source],
        };
      }

      const lead =
        rule.qualified === 'yes'
          ? `Yes — Chinmoy is a strong fit for a **${rule.label}** role.`
          : rule.qualified === 'partial'
            ? `Partially — Chinmoy has solid overlap for **${rule.label}**, with a couple of gaps worth noting:`
            : `No — Chinmoy is not the right fit for **${rule.label}**.`;

      return {
        answer: [lead, ...rule.reasons.map((r) => `• ${r}`)].join('\n'),
        sources: [rule.source],
      };
    }
  }

  // Generic yes/no question without a matched role
  if (yesNoOnly) {
    return {
      answer: 'Yes, for Full-Stack, Backend, Systems, Flutter/Android, or AI-tooling engineering roles.',
      sources: [
        {
          id: 'src-generic-fit',
          label: 'profile/index.md',
          section: 'Profile',
          snippet: `${PROFILE.role} — ${PROFILE.subline}`,
          score: 0.85,
        },
      ],
    };
  }

  return null;
}

function retrieveLocalResponse(
  query: string,
  history: ChatMessageRecord[] = []
): { answer: string; sources: SourceCitation[] } {
  const q = query.toLowerCase().trim();
  const has = (terms: string[]) => terms.some((t) => q.includes(t));

  // Follow-up awareness using short-term in-memory history
  if (/^(why|explain|elaborate|tell me more|details|proof|how so|give reasons)\??$/.test(q)) {
    const prevUser = [...history]
      .reverse()
      .find((m) => m.role === 'user' && m.content.trim().toLowerCase() !== q);
    if (prevUser) {
      const followRole = evaluateRoleFit(prevUser.content.replace(/yes\s*(or|\/)\s*no(\s*only)?/gi, ''));
      if (followRole) return followRole;
    }
  }

  // Role-fit & constrained yes/no evaluator FIRST
  const fitMatch = evaluateRoleFit(query);
  if (fitMatch) return fitMatch;

  // LeetCode / DSA / Competitive programming
  if (has(['leetcode', 'dsa', 'problem', 'cp', 'competitive', 'streak', 'coding stats'])) {
    return {
      answer: [
        `LeetCode (@${leetcodeData.username || 'Itschinmoy'}):`,
        `• Total solved: **${leetcodeData.totalSolved}** (Easy ${leetcodeData.easySolved} · Medium ${leetcodeData.mediumSolved} · Hard ${leetcodeData.hardSolved})`,
        `• Last year submissions: **${leetcodeData.totalLastYear}** across **${leetcodeData.totalActiveDays}** active days`,
        `• Longest streak: **${leetcodeData.longestStreak} days**`,
        leetcodeData.profileUrl ? `• Profile: ${leetcodeData.profileUrl}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
      sources: [
        {
          id: 'src-leetcode',
          label: 'data/leetcode-data.json',
          section: 'Profile',
          snippet: `${leetcodeData.totalSolved} solved (${leetcodeData.easySolved}E / ${leetcodeData.mediumSolved}M / ${leetcodeData.hardSolved}H), ${leetcodeData.longestStreak}d streak.`,
          score: 0.98,
        },
      ],
    };
  }

  // GitHub stats
  if (has(['github stat', 'contributions', 'commits', 'repos count', 'public repo'])) {
    return {
      answer: [
        `GitHub (@${githubData.username}):`,
        `• **${githubData.publicRepos}** public repositories`,
        `• **${githubData.totalLastYear}** contributions over the last year (longest streak **${githubData.longestStreak}d**)`,
        `• Top languages: ${PROFILE.languages.map((l) => `${l.name} ${l.percent}%`).join(' · ')}`,
        `• Profile: ${PROFILE.githubUrl}`,
      ].join('\n'),
      sources: [
        {
          id: 'src-gh',
          label: 'data/github-data.json',
          section: 'Profile',
          snippet: `${githubData.publicRepos} public repos, ${githubData.totalLastYear} contributions.`,
          score: 0.97,
        },
      ],
    };
  }

  // Availability / location / joining / graduation
  if (has(['available', 'join', 'notice', 'remote', 'relocate', 'location', 'where is he', 'city', 'india', 'noida', 'salary', 'ctc'])) {
    return {
      answer: [
        `Chinmoy is based in **${PROFILE.location}** and currently **${PROFILE.status}** for internships and engineering roles.`,
        `• Education: ${PROFILE.education.degree} at ${PROFILE.education.school} (${PROFILE.education.graduation}).`,
        `• Best way to discuss availability, compensation, or remote/onsite logistics: message him directly via the **Contact** tab or email \`${PROFILE.email}\`.`,
      ].join('\n'),
      sources: [
        {
          id: 'src-avail',
          label: 'profile/contact.md',
          section: 'Profile',
          snippet: `${PROFILE.status} · ${PROFILE.location} · ${PROFILE.education.graduation}`,
          score: 0.94,
        },
      ],
    };
  }

  // Project-specific deep dives
  if (has(['kairos', 'oil spill', 'sih', 'ntro', 'inspection'])) {
    const p = PROJECTS.find((x) => x.id === 'kairos')!;
    return {
      answer: [
        `Kairos — ${p.tag} (${p.repoUrl})`,
        ...p.details.map((d) => `• ${d}`),
        '',
        `Stack: ${p.stack.join(', ')}`,
      ].join('\n'),
      sources: [
        {
          id: 'src-kairos-fs',
          label: 'resumes/fullstack.pdf · Kairos',
          section: 'Resume · Full-Stack',
          snippet: p.details[1],
          score: 0.97,
        },
        {
          id: 'src-kairos-mob',
          label: 'resumes/mobile.pdf · Kairos',
          section: 'Resume · Mobile',
          snippet: p.details[2],
          score: 0.94,
        },
      ],
    };
  }

  if (has(['orderup', 'order up', 'canteen', 'razorpay', 'socket', 'qr_flutter'])) {
    const p = PROJECTS.find((x) => x.id === 'orderup')!;
    return {
      answer: [
        `OrderUp — ${p.tag} (${p.repoUrl})`,
        ...p.details.map((d) => `• ${d}`),
        '',
        `Stack: ${p.stack.join(', ')}`,
      ].join('\n'),
      sources: [
        {
          id: 'src-orderup-fs',
          label: 'resumes/fullstack.pdf · OrderUp',
          section: 'Resume · Full-Stack',
          snippet: p.details[2],
          score: 0.96,
        },
        {
          id: 'src-orderup-mob',
          label: 'resumes/mobile.pdf · OrderUp',
          section: 'Resume · Mobile',
          snippet: p.details[1],
          score: 0.93,
        },
      ],
    };
  }

  if (has(['ixia', 'terminal', 'agent', 'groq', 'pnpm', 'monorepo', 'vitest', 'ai coding'])) {
    const p = PROJECTS.find((x) => x.id === 'ixia')!;
    return {
      answer: [
        `Ixia — ${p.tag} (${p.repoUrl})`,
        ...p.details.map((d) => `• ${d}`),
        '',
        `Stack: ${p.stack.join(', ')}`,
      ].join('\n'),
      sources: [
        {
          id: 'src-ixia',
          label: 'resumes/fullstack.pdf · Ixia',
          section: 'Projects',
          snippet: p.details[0] + ' ' + p.details[2],
          score: 0.97,
        },
      ],
    };
  }

  if (has(['irys', 'ble', 'bluetooth', 'gatt', 'kotlin', 'compose', 'android', 'offline emergency'])) {
    const p = PROJECTS.find((x) => x.id === 'irys')!;
    return {
      answer: [
        `Irys — ${p.tag} (${p.repoUrl})`,
        ...p.details.map((d) => `• ${d}`),
        '',
        `Stack: ${p.stack.join(', ')}`,
      ].join('\n'),
      sources: [
        {
          id: 'src-irys',
          label: 'resumes/mobile.pdf · Irys',
          section: 'Projects',
          snippet: p.details[0] + ' ' + p.details[1],
          score: 0.97,
        },
      ],
    };
  }

  // Experience deep dives
  if (has(['nirvighna', 'kaamdhanda', 'fieldboy', 'blogger', 'intern', 'riverpod'])) {
    const e = EXPERIENCE[0];
    return {
      answer: [
        `${e.role} @ ${e.company} (${e.period})`,
        ...e.details.map((d) => `• ${d}`),
        '',
        `Stack: ${e.stack.join(', ')}`,
      ].join('\n'),
      sources: [
        {
          id: 'src-exp-nirvighna',
          label: 'resumes/fullstack.pdf · Experience',
          section: 'Experience',
          snippet: e.details[0],
          score: 0.98,
        },
        {
          id: 'src-exp-nirvighna-mob',
          label: 'resumes/mobile.pdf · Experience',
          section: 'Resume · Mobile',
          snippet: e.details[2],
          score: 0.91,
        },
      ],
    };
  }

  if (has(['brl', 'blockchain', 'blockverse', 'akgec lab', 'nexus', 'attendance', 'biometric', 'ledger'])) {
    const e = EXPERIENCE[1];
    return {
      answer: [
        `${e.role} @ ${e.company} (${e.period})`,
        ...e.details.map((d) => `• ${d}`),
        '',
        `Stack: ${e.stack.join(', ')}`,
      ].join('\n'),
      sources: [
        {
          id: 'src-exp-brl',
          label: 'experience/brl-akgec.md',
          section: 'Experience',
          snippet: e.details[0],
          score: 0.96,
        },
      ],
    };
  }

  // Compare Full-Stack vs Mobile
  if (has(['compare', 'versus', 'vs', 'difference', 'two resume', 'both resume'])) {
    return {
      answer: [
        'Chinmoy maintains two distinct engineering tracks (both viewable via the CV menu):',
        '• Full-Stack & Backend: Node.js, Express, TypeScript, REST APIs (JWT, RBAC, Zod), Socket.IO, SSE, React, Next.js, MongoDB, PostgreSQL, Redis, Docker, and CI/CD.',
        '• Mobile & Android: Flutter, Dart, Riverpod, BLoC, GoRouter, Hive offline-first sync, Kotlin, Jetpack Compose, MVVM, Hilt, Room, BLE, Firebase, Google Maps, and Razorpay.',
        '',
        'Shared strengths across both tracks: idempotency, real-time systems, automated testing (Jest, Supertest, Vitest), and shipping end-to-end apps.',
      ].join('\n'),
      sources: [
        {
          id: 'src-cmp-fs',
          label: 'resumes/fullstack.pdf',
          section: 'Resume · Full-Stack',
          snippet: `Backend: ${SKILLS_KNOWLEDGE.fullstack.backend.slice(0, 6).join(', ')}`,
          score: 0.95,
        },
        {
          id: 'src-cmp-mob',
          label: 'resumes/mobile.pdf',
          section: 'Resume · Mobile',
          snippet: `Mobile: ${SKILLS_KNOWLEDGE.mobile.mobile.slice(0, 6).join(', ')}`,
          score: 0.95,
        },
      ],
    };
  }

  // Soft skills & leadership
  if (has(['soft', 'team', 'leader', 'volunteer', 'event', 'communicat', 'habit', 'strength', 'culture'])) {
    return {
      answer: [
        'Key soft skills & leadership signals evidenced in Chinmoy’s work:',
        ...SKILLS_KNOWLEDGE.soft.map((s) => `• ${s.name}: ${s.detail}`),
      ].join('\n'),
      sources: [
        {
          id: 'src-soft-lead',
          label: 'leadership/blockverse.md',
          section: 'Experience',
          snippet: EXPERIENCE[1].details[2],
          score: 0.95,
        },
        {
          id: 'src-soft-test',
          label: 'projects/testing-metrics.md',
          section: 'Skills',
          snippet: SKILLS_KNOWLEDGE.soft[2].detail,
          score: 0.89,
        },
      ],
    };
  }

  // Skills & stack
  if (has(['skill', 'tech', 'stack', 'language', 'database', 'tool', 'backend', 'mobile', 'flutter', 'react', 'node', 'python'])) {
    return {
      answer: [
        'Full technical skill inventory:',
        `• Languages: ${SKILLS_KNOWLEDGE.fullstack.languages.join(', ')}`,
        `• Backend & APIs: ${SKILLS_KNOWLEDGE.fullstack.backend.join(', ')}`,
        `• Frontend & Mobile: ${SKILLS_KNOWLEDGE.fullstack.frontend.join(', ')}`,
        `• Native Android & Mobile Services: Kotlin, Jetpack Compose, Room, Hilt, ${SKILLS_KNOWLEDGE.mobile.services.join(', ')}`,
        `• Databases: ${SKILLS_KNOWLEDGE.fullstack.databases.join(', ')}`,
        `• Tools & Fundamentals: ${SKILLS_KNOWLEDGE.fullstack.tools.join(', ')}`,
      ].join('\n'),
      sources: [
        {
          id: 'src-skills-fs',
          label: 'resumes/fullstack.pdf · Skills',
          section: 'Skills',
          snippet: `Languages: ${SKILLS_KNOWLEDGE.fullstack.languages.join(', ')}`,
          score: 0.96,
        },
        {
          id: 'src-skills-mob',
          label: 'resumes/mobile.pdf · Skills',
          section: 'Resume · Mobile',
          snippet: `Mobile: ${SKILLS_KNOWLEDGE.mobile.mobile.slice(0, 8).join(', ')}`,
          score: 0.92,
        },
      ],
    };
  }

  // Best / strongest project
  if (has(['best project', 'strongest project', 'favorite project', 'top project', 'flagship'])) {
    return {
      answer: [
        'For backend/systems roles, **Kairos** is the strongest flagship (28 REST APIs, JWT/RBAC, idempotency keys, offline Hive replay, 17 Jest/Supertest tests).',
        'For AI/tooling roles, **Ixia** stands out (12-package pnpm monorepo, Groq streaming, tool schemas, 40 Vitest files).',
        'For native mobile, **Irys** shows deep Android systems skill (98 Kotlin files, Compose, Hilt, Room, BLE GATT).',
      ].join('\n'),
      sources: [
        {
          id: 'src-best',
          label: 'projects/highlights.md',
          section: 'Projects',
          snippet: 'Kairos (systems/backend), Ixia (AI agent), Irys (BLE Android).',
          score: 0.95,
        },
      ],
    };
  }

  // Education, contact, resume, hiring
  if (has(['edu', 'college', 'degree', 'akgec', 'graduate', 'contact', 'email', 'phone', 'reach', 'hire', 'resume', 'pdf', 'linkedin', 'github'])) {
    return {
      answer: [
        `Education: ${PROFILE.education.degree} at ${PROFILE.education.school}, ${PROFILE.education.location} (${PROFILE.education.graduation}).`,
        '',
        'Direct links & contact:',
        `• Email: ${PROFILE.email}`,
        `• Phone: ${PROFILE.phone}`,
        `• GitHub: ${PROFILE.githubUrl} (${PROFILE.stats[0].value} public repos · ${PROFILE.stats[1].value} contributions)`,
        `• LeetCode: ${leetcodeData.profileUrl || 'Itschinmoy'} (${leetcodeData.totalSolved} solved · ${leetcodeData.longestStreak}d streak)`,
        `• LinkedIn: ${PROFILE.linkedinUrl}`,
        '• Use the **Contact** tab to send a direct message right inside the portal.',
      ].join('\n'),
      sources: [
        {
          id: 'src-profile-contact',
          label: 'resumes/header+education.pdf',
          section: 'Profile',
          snippet: `${PROFILE.email} · ${PROFILE.phone} · ${PROFILE.education.school} (${PROFILE.education.graduation})`,
          score: 0.97,
        },
      ],
    };
  }

  // All experience summary
  if (has(['experience', 'work', 'career', 'job', 'history'])) {
    return {
      answer: [
        'Chinmoy’s engineering experience:',
        ...EXPERIENCE.map((e) => `• ${e.role} @ ${e.company} (${e.period}) — ${e.details[0]}`),
        '',
        'Ask specifically about "Nirvighna" or "Blockchain Research Lab" for full bullet breakdowns.',
      ].join('\n'),
      sources: EXPERIENCE.map((e, i) => ({
        id: `src-exp-all-${i}`,
        label: `experience/${e.id}.md`,
        section: 'Experience',
        snippet: e.details[0],
        score: Number((0.95 - i * 0.04).toFixed(2)),
      })),
    };
  }

  // All projects overview
  if (has(['project', 'repo', 'build', 'built', 'portfolio', 'list'])) {
    return {
      answer: [
        'Chinmoy’s 4 flagship projects (ask about any one by name for architecture details):',
        ...PROJECTS.map((p) => `• ${p.name} (${p.tag}): ${p.details[0]}`),
      ].join('\n'),
      sources: PROJECTS.map((p, i) => ({
        id: `src-proj-all-${i}`,
        label: `projects/${p.id}.md`,
        section: 'Projects',
        snippet: p.details[0],
        score: Number((0.94 - i * 0.03).toFixed(2)),
      })),
    };
  }

  // Greetings / small talk
  if (/^(hi|hello|hey|yo|sup|namaste|hola|good\s*(morning|afternoon|evening))\b/.test(q)) {
    return {
      answer:
        "Hey. Ask me anything about Chinmoy — his projects (Kairos, OrderUp, Ixia, Irys), Nirvighna internship, LeetCode/GitHub stats, or role-fit questions like \"is he qualified for a system engineer role? yes or no only\".",
      sources: [
        {
          id: 'src-greet',
          label: 'profile/index.md',
          section: 'Profile',
          snippet: `${PROFILE.name} — ${PROFILE.role}`,
          score: 0.9,
        },
      ],
    };
  }

  // Smart fallback
  return {
    answer: [
      `I don’t have a direct match for "${query.trim()}", so here’s what I can answer precisely:`,
      '• Role-fit & yes/no checks: e.g. "is he qualified for system engineer role? yes or no only"',
      '• Experience & Stats: Nirvighna Services intern, Blockchain Research Lab, GitHub & LeetCode stats.',
      '• Projects: Kairos (SIH 2026), OrderUp, Ixia (terminal AI agent), and Irys (offline BLE Android).',
    ].join('\n'),
    sources: [
      {
        id: 'src-index',
        label: 'profile/index.md',
        section: 'Profile',
        snippet: `${PROFILE.name} — ${PROFILE.subline}`,
        score: 0.78,
      },
    ],
  };
}

export async function sendChatMessage(
  message: string,
  history: ChatMessageRecord[],
  signal?: AbortSignal
): Promise<ChatResponsePayload> {
  const start = performance.now();

  try {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({
        message,
        top_k: 4,
        history: history
          .filter((m) => m.id !== 'welcome-msg')
          .slice(-6)
          .map((m) => ({
            role: m.role,
            content: m.content,
          })),
      }),
    });

    if (response.ok) {
      const data = (await response.json()) as {
        answer: string;
        sources?: SourceCitation[];
        latency_ms?: number;
        retrieval_backend?: string;
        model?: string;
      };
      const sources = data.sources ?? [];
      return {
        answer: data.answer,
        sources,
        pipeline: buildPipeline('live-fastapi', sources.length, data.retrieval_backend, data.model),
        mode: 'live-fastapi',
        latencyMs: Math.round(data.latency_ms ?? performance.now() - start),
        retrievalBackend: data.retrieval_backend,
        model: data.model,
      };
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    // Fall back cleanly to local role-fit & RAG engine when backend is offline.
  }

  await new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(resolve, 360);
    if (signal) {
      signal.addEventListener(
        'abort',
        () => {
          window.clearTimeout(timer);
          reject(new DOMException('Aborted', 'AbortError'));
        },
        { once: true }
      );
    }
  });

  const { answer, sources } = retrieveLocalResponse(message, history);
  return {
    answer,
    sources,
    pipeline: buildPipeline('demo-rag', sources.length),
    mode: 'demo-rag',
    latencyMs: Math.round(performance.now() - start),
  };
}
