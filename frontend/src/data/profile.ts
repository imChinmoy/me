import githubData from './github-data.json';

export interface ResumeDocument {
  id: 'fullstack' | 'mobile';
  shortLabel: string;
  title: string;
  subtitle: string;
  filename: string;
  url: string;
}

export interface ExperienceRecord {
  id: string;
  role: string;
  company: string;
  shortLabel: string;
  period: string;
  achievement: string;
  stack: string[];
  details: string[];
  prompt: string;
}

export interface ProjectRecord {
  id: 'kairos' | 'orderup' | 'ixia' | 'irys';
  name: string;
  tag: string;
  metric: string;
  oneLiner: string;
  language: string;
  repoUrl: string;
  details: string[];
  stack: string[];
  prompt: string;
}

const repoLinks = githubData.repoLinks as Record<
  string,
  { url: string; stars: number; forks: number }
>;

export const RESUMES: ResumeDocument[] = [
  {
    id: 'fullstack',
    shortLabel: 'Full-Stack PDF',
    title: 'Software Engineer · Full-Stack & Backend',
    subtitle: 'Node.js, TypeScript, React, Next.js, MongoDB, PostgreSQL, Docker, CI/CD',
    filename: 'Chinmoy_Senapoti_FullStack_Resume.pdf',
    url: '/resumes/Chinmoy_Senapoti_FullStack_Resume.pdf',
  },
  {
    id: 'mobile',
    shortLabel: 'Mobile PDF',
    title: 'Flutter · Mobile & Android Developer',
    subtitle: 'Flutter, Dart, Riverpod, Kotlin, Jetpack Compose, Hive, Firebase, BLE',
    filename: 'Chinmoy_Senapoti_Mobile_Resume.pdf',
    url: '/resumes/Chinmoy_Senapoti_Mobile_Resume.pdf',
  },
];

export const PROFILE = {
  name: 'Chinmoy Senapoti',
  handle: 'imChinmoy',
  role: 'Full-Stack & Mobile Engineer',
  status: 'Open to roles',
  location: 'Noida, UP · India',
  phone: '+91-7637960529',
  email: 'builtby.chinmoy@gmail.com',
  githubUrl: githubData.profileUrl || 'https://github.com/imChinmoy',
  linkedinUrl: 'https://www.linkedin.com/in/chinmoysenapoti/',
  linkedinLabel: 'linkedin.com/in/chinmoysenapoti',
  education: {
    school: 'Ajay Kumar Garg Engineering College (AKGEC)',
    degree: 'B.Tech in Computer Science',
    location: 'Ghaziabad, UP',
    graduation: 'Expected May 2028',
  },
  avatarUrl: '/avatar.webp',
  shortBio:
    'Software engineer shipping REST APIs, full-stack web apps, Flutter/Android apps, and terminal AI tooling.',
  headline: 'Selected engineering work',
  subline: '2 production apps · 4 shipped projects · B.Tech CS @ AKGEC ’28.',
  stats: [
    { label: 'Public repos', value: String(githubData.publicRepos) },
    { label: 'Year contrib.', value: String(githubData.totalLastYear) },
    { label: 'Prod apps', value: '2' },
  ],
  languages: githubData.languages,
};

export const EXPERIENCE: ExperienceRecord[] = [
  {
    id: 'nirvighna',
    role: 'Software Developer Intern',
    company: 'Nirvighna Services Pvt. Ltd.',
    shortLabel: 'Nirvighna Services',
    period: 'Mar 2026 – Jul 2026',
    achievement:
      'Integrated 60+ REST endpoints, SSE/FCM real-time channels, and idempotent Razorpay payments across 2 production apps.',
    stack: ['Flutter', 'Dart', 'Riverpod', 'REST APIs', 'SSE', 'FCM', 'Razorpay', 'Firebase'],
    details: [
      'Integrated 60+ REST API endpoints across 2 production apps (KaamDhanda and KaamDhanda Partner), covering Blogger and FieldBoy service workflows with loading, error, and data states.',
      'Engineered 2 real-time channels (Server-Sent Events and FCM push notifications) with client-side caching to cut redundant network calls.',
      'Migrated state management from Provider to Riverpod 2.x, reducing technical debt and improving maintainability.',
      'Integrated Razorpay with idempotent payments, Firebase Analytics & Crashlytics, Google Maps SDK, and deep links across 15+ screens.',
    ],
    prompt: 'Tell me about Chinmoy’s internship at Nirvighna Services.',
  },
  {
    id: 'brl',
    role: 'Developer & Event Coordinator',
    company: 'Blockchain Research Lab, AKGEC',
    shortLabel: 'Blockchain Lab, AKGEC',
    period: 'Sep 2025 – Present',
    achievement:
      'Shipped 3 lab apps (including BRL NEXUS), a biometric/QR attendance module, and led BLOCKVERSE Hackathon workflows.',
    stack: ['Flutter', 'Node.js', 'Riverpod', 'RBAC', 'QR & Biometrics'],
    details: [
      'Created 3 applications for the lab: BRL NEXUS, the lab web portal, and an event portal using Flutter, Node.js, and Riverpod.',
      'Built a biometric and QR attendance module (2 check-in methods) and decentralized ledger settings with RBAC for on-chain product tracking.',
      'Coordinated the BLOCKVERSE Hackathon end to end, leading release workflows and smart-contract testing.',
    ],
    prompt: 'What has Chinmoy built at Blockchain Research Lab (AKGEC)?',
  },
];

export const PROJECTS: ProjectRecord[] = [
  {
    id: 'kairos',
    name: 'Kairos',
    tag: 'SIH 2026 · NTRO',
    metric: '28 REST APIs · 17 tests',
    oneLiner:
      'Offline-first oil spill field platform with idempotent sync queue, JWT/RBAC gateway, and Hive replay.',
    language: 'TypeScript',
    repoUrl: repoLinks.kairos?.url || 'https://github.com/imChinmoy/Kairos',
    stack: ['Node.js', 'TypeScript', 'MongoDB', 'Flutter', 'Hive'],
    details: [
      'Field intelligence platform for oil spill detection (SIH 2026, NTRO) spanning a TypeScript API gateway and an 8-module offline-first Flutter client.',
      'Backend: 28 REST endpoints, JWT access/refresh tokens, 3 middleware layers (auth, RBAC, rate limiting), Zod validation, audit logging, 9 Mongoose collections, and idempotency keys for offline sync.',
      'Mobile: Hive offline sync queue replaying 4 request types (POST, PUT, PATCH, file upload) with retry tracking, flutter_map, and FCM.',
      'Verified auth and authorization flows with 17 Jest + Supertest test cases and OpenAPI/Swagger documentation.',
    ],
    prompt: 'Break down the Kairos project (SIH 2026) in detail.',
  },
  {
    id: 'orderup',
    name: 'OrderUp',
    tag: 'Payments · Real-time',
    metric: '11 modules · 25 APIs',
    oneLiner:
      'Campus canteen app with server-verified Razorpay checkout, live Socket.IO order tracking, and QR pickup.',
    language: 'Dart',
    repoUrl: repoLinks.orderup?.url || 'https://github.com/imChinmoy/OrderUp',
    stack: ['Flutter', 'Riverpod', 'Node.js', 'Socket.IO', 'Razorpay'],
    details: [
      'Canteen management app with 25 REST endpoints (Node.js, Express, MongoDB) and an 11-module, 115-Dart-file Flutter client for student and admin roles.',
      'Clean architecture (data, domain, presentation) with Riverpod, GoRouter, Hive persistence, geolocator, and QR verification (qr_flutter & mobile_scanner).',
      'Secured with JWT, admin-only routes, Helmet, and SendGrid email flows; integrated Razorpay server-side verification and 3 Socket.IO events across 5 order statuses.',
    ],
    prompt: 'How did Chinmoy build OrderUp and handle payments?',
  },
  {
    id: 'ixia',
    name: 'Ixia',
    tag: 'Terminal AI Agent',
    metric: '12 packages · 40 tests',
    oneLiner:
      'Provider-agnostic terminal coding agent streaming from Groq with tool schemas and secret filtering.',
    language: 'TypeScript',
    repoUrl: repoLinks.ixia?.url || 'https://github.com/imChinmoy/Ixia',
    stack: ['TypeScript', 'Node.js', 'pnpm', 'Groq', 'Vitest'],
    details: [
      'AI coding agent for the terminal architected as a 12-package pnpm monorepo (agent, planner, LLM, tools, context, verification).',
      'Provider-agnostic LLM layer streaming from Groq with a schema-validated tool registry.',
      'Safe agent loop featuring iteration limits, AbortSignal cancellation, and automatic exclusion of .env files and credentials from LLM context.',
      'Covered by 40 Vitest test files across packages.',
    ],
    prompt: 'Tell me about Ixia, Chinmoy’s terminal AI coding agent.',
  },
  {
    id: 'irys',
    name: 'Irys',
    tag: 'Offline BLE · Android',
    metric: '98 Kotlin files · 35 tests',
    oneLiner:
      'Native Android offline emergency messenger using Bluetooth Low Energy GATT, Room TTL, and MVVM.',
    language: 'Kotlin',
    repoUrl: repoLinks.irys?.url || 'https://github.com/imChinmoy/Irys',
    stack: ['Kotlin', 'Compose', 'Hilt', 'Room', 'BLE'],
    details: [
      'Native Android offline emergency messaging app over Bluetooth Low Energy with a 4-characteristic GATT service.',
      '98 Kotlin files across 9 feature modules using Jetpack Compose, MVVM, Hilt DI, and Room local persistence.',
      'Supports 4 message priority levels, a 24-hour TTL, and 35 unit tests.',
    ],
    prompt: 'How does Irys work offline over Bluetooth Low Energy?',
  },
];

export const SKILLS_KNOWLEDGE = {
  fullstack: {
    languages: ['TypeScript', 'JavaScript', 'Python', 'Dart', 'Kotlin', 'C++', 'SQL'],
    backend: ['Node.js', 'Express.js', 'REST APIs', 'JWT', 'RBAC', 'Zod', 'Socket.IO', 'WebRTC', 'Server-Sent Events'],
    frontend: ['React', 'Next.js', 'HTML5', 'CSS3', 'Tailwind CSS', 'Flutter', 'Riverpod'],
    databases: ['PostgreSQL', 'MongoDB', 'Redis', 'Firebase (Analytics, Crashlytics, FCM)'],
    tools: ['Git', 'GitHub Actions', 'Docker', 'CI/CD', 'Jest', 'Vitest', 'DSA', 'OOP', 'System Design'],
  },
  mobile: {
    mobile: ['Flutter', 'Dart', 'Riverpod', 'BLoC', 'Provider', 'GoRouter', 'Kotlin', 'Jetpack Compose', 'Android SDK', 'Room', 'Hilt'],
    services: ['Firebase Analytics', 'Crashlytics', 'FCM', 'Google Maps', 'Deep Linking', 'SSE', 'Razorpay', 'Dio', 'Hive', 'BLE'],
    architecture: ['MVVM', 'Clean Architecture', 'State Management', 'Offline-first Design', 'Unit Testing', 'DSA', 'OOP'],
  },
  soft: [
    {
      name: 'End-to-end ownership',
      detail: 'Ships production features across API, state, caching, payments, monitoring, and deep linking rather than isolated tickets.',
    },
    {
      name: 'Technical leadership & coordination',
      detail: 'Coordinates the BLOCKVERSE Hackathon at Blockchain Research Lab, leading release workflows and smart-contract testing.',
    },
    {
      name: 'Reliability & testing mindset',
      detail: 'Backs core systems with idempotency keys, credential filtering, and automated suites (40 Vitest files in Ixia, 35 unit tests in Irys, 17 Jest/Supertest cases in Kairos).',
    },
    {
      name: 'Cross-stack adaptability',
      detail: 'Switches comfortably between Node.js/TypeScript APIs, React/Next.js web UIs, Flutter/Dart apps, and native Kotlin Android.',
    },
    {
      name: 'Refactoring & maintainability',
      detail: 'Proactively reduces technical debt — e.g., migrating KaamDhanda from Provider to Riverpod 2.x and enforcing Clean Architecture modules.',
    },
  ],
};

export const ABSTRACT_TOPICS = [
  { label: 'Full-Stack vs Mobile', prompt: 'Compare Chinmoy’s Full-Stack/Backend and Mobile skill sets.' },
  { label: 'Soft skills', prompt: 'What are Chinmoy’s soft skills and leadership experience?' },
  { label: 'Skills & tools', prompt: 'List Chinmoy’s technical skills, languages, and databases.' },
  { label: 'Education & contact', prompt: 'Where does Chinmoy study and how can I reach him?' },
];

export const PROMPT_SUGGESTIONS: Array<{ label: string; category: string; prompt: string }> = [
  { label: 'Nirvighna intern', category: 'Work', prompt: 'Tell me about Chinmoy’s internship at Nirvighna Services.' },
  { label: 'Kairos (SIH)', category: 'Backend', prompt: 'Break down the Kairos project (SIH 2026) in detail.' },
  { label: 'Ixia AI agent', category: 'AI', prompt: 'Tell me about Ixia, Chinmoy’s terminal AI coding agent.' },
  { label: 'OrderUp', category: 'Full-Stack', prompt: 'How did Chinmoy build OrderUp and handle payments?' },
  { label: 'Irys (BLE)', category: 'Android', prompt: 'How does Irys work offline over Bluetooth Low Energy?' },
  { label: 'Full-Stack vs Mobile', category: 'Skills', prompt: 'Compare Chinmoy’s Full-Stack/Backend and Mobile skill sets.' },
  { label: 'Soft skills', category: 'Team', prompt: 'What are Chinmoy’s soft skills and leadership experience?' },
];
