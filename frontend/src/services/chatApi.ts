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
    { id: 'query', label: 'Query Parse', detail: 'Intent + history window' },
    {
      id: 'retrieve',
      label: isQdrant ? 'Qdrant Hybrid RAG' : mode === 'live-fastapi' ? 'Lexical RAG' : 'Local RAG Sim',
      detail: `${sourceCount} grounded chunk${sourceCount === 1 ? '' : 's'}`,
    },
    {
      id: 'model',
      label: mode === 'live-fastapi' ? 'Groq LLM' : 'Resume Retriever',
      detail: model || (mode === 'live-fastapi' ? 'openai/gpt-oss-120b' : 'Backend offline'),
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
    content: [
      'I’m AskMyBot — I hold the full details intentionally kept off the page.',
      '',
      'Ask about Chinmoy’s Nirvighna internship, Blockchain Research Lab work, projects (Kairos, OrderUp, Ixia, Irys), Full-Stack vs Mobile skills, soft skills, education, or contact info.',
    ].join('\n'),
    timestamp: nowTime(),
    mode: 'demo-rag',
    latencyMs: 0,
    sources: [
      {
        id: 'init-resumes',
        label: 'resumes/fullstack+mobile.pdf',
        section: 'Profile',
        snippet: `${PROFILE.name} · ${PROFILE.education.school} (${PROFILE.education.graduation}) · ${PROFILE.stats[0].value} repos · ${PROFILE.stats[1].value} yearly contributions.`,
        score: 0.98,
      },
    ],
  };
}

function retrieveLocalResponse(query: string): { answer: string; sources: SourceCitation[] } {
  const q = query.toLowerCase();
  const has = (terms: string[]) => terms.some((t) => q.includes(t));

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
        'Chinmoy maintains two distinct engineering tracks (both viewable via the Resume PDF buttons in the sidebar):',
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

  // Education, contact, resume, hiring
  if (has(['edu', 'college', 'degree', 'akgec', 'graduate', 'contact', 'email', 'phone', 'reach', 'hire', 'resume', 'pdf', 'linkedin', 'github'])) {
    return {
      answer: [
        `Education: ${PROFILE.education.degree} at ${PROFILE.education.school}, ${PROFILE.education.location} (${PROFILE.education.graduation}).`,
        '',
        'Direct links & contact:',
        `• Email: ${PROFILE.email}`,
        `• Phone: ${PROFILE.phone}`,
        `• GitHub: ${PROFILE.githubUrl} (${PROFILE.stats[0].value} public repos · ${PROFILE.stats[1].value} contributions in the last year)`,
        `• LinkedIn: ${PROFILE.linkedinUrl}`,
        '• Resumes: Click "Full-Stack PDF" or "Mobile PDF" in the sidebar to view or download.',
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

  // Smart fallback
  return {
    answer: [
      `I don’t have a direct keyword match for "${query.trim()}", so here’s a quick map of what I can answer deeply:`,
      '• Experience: Nirvighna Services intern (2 production apps, 60+ APIs) & Blockchain Research Lab at AKGEC (BLOCKVERSE, BRL NEXUS).',
      '• Projects: Kairos (SIH 2026 NTRO), OrderUp (payments + Socket.IO), Ixia (12-package terminal AI agent), Irys (offline BLE Android app).',
      '• Skills & Fit: Full-Stack vs Mobile comparison, testing/reliability habits, soft skills, education (AKGEC ’28), and contact info.',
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
    // Fall back cleanly to local grounded demo retrieval when backend is offline.
  }

  await new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(resolve, 420);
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

  const { answer, sources } = retrieveLocalResponse(message);
  return {
    answer,
    sources,
    pipeline: buildPipeline('demo-rag', sources.length),
    mode: 'demo-rag',
    latencyMs: Math.round(performance.now() - start),
  };
}
