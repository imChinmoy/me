import { useEffect, useRef, useState } from 'react';
import { DEFAULT_PIPELINE, type SharedChatState } from './components/AskMyBot';
import { BotCompanion } from './components/BotCompanion';
import { MobileBottomDock } from './components/MobileBottomDock';
import {
  ActivityView,
  BotView,
  ContactView,
  OverviewView,
  ProjectsView,
} from './components/PortalViews';
import { ProjectDossierModal } from './components/ProjectDossierModal';
import { ResumeModal } from './components/ResumeModal';
import { TopBar, type PortalView } from './components/TopBar';
import { PROFILE, type ProjectRecord, type ResumeDocument } from './data/profile';
import { applyThemeMetaAndFavicon } from './lib/themeFavicon';
import {
  type ChatMessageRecord,
  type PipelineStep,
  type SourceCitation,
  getInitialBotMessage,
} from './services/chatApi';

const VALID_VIEWS: PortalView[] = ['overview', 'projects', 'askmybot', 'activity', 'contact'];

function getInitialView(): PortalView {
  if (typeof window === 'undefined') return 'overview';
  const hash = window.location.hash.replace('#', '').toLowerCase() as PortalView;
  return VALID_VIEWS.includes(hash) ? hash : 'overview';
}

export default function App() {
  const [activeView, setActiveView] = useState<PortalView>(getInitialView);
  const [activeResumeId, setActiveResumeId] = useState<ResumeDocument['id'] | null>(null);
  const [inspectedProject, setInspectedProject] = useState<ProjectRecord | null>(null);
  const [queuedPrompt, setQueuedPrompt] = useState<{ id: number; text: string } | null>(null);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);

  // Short-term in-memory conversation state: survives tab switches, resets cleanly on page refresh
  const [messages, setMessages] = useState<ChatMessageRecord[]>(() => [getInitialBotMessage()]);
  const [pipeline, setPipeline] = useState<PipelineStep[]>(DEFAULT_PIPELINE);
  const [lastMode, setLastMode] = useState<'demo-rag' | 'live-fastapi'>('demo-rag');
  const [selectedSource, setSelectedSource] = useState<SourceCitation | null>(null);

  const chatState: SharedChatState = {
    messages,
    setMessages,
    pipeline,
    setPipeline,
    lastMode,
    setLastMode,
    selectedSource,
    setSelectedSource,
  };

  useEffect(() => {
    document.documentElement.classList.add('dark');
    applyThemeMetaAndFavicon('dark');
  }, []);

  useEffect(() => {
    const onHashChange = () => setActiveView(getInitialView());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const selectView = (view: PortalView) => {
    setActiveView(view);
    if (window.location.hash !== `#${view}`) {
      window.history.pushState(null, '', `#${view}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openBotWithOptionalPrompt = (promptText?: string) => {
    if (promptText) {
      setQueuedPrompt({ id: Date.now(), text: promptText });
    }
    if (activeView !== 'askmybot') {
      selectView('askmybot');
    }
    window.setTimeout(() => {
      composerRef.current?.focus({ preventScroll: true });
    }, 220);
  };

  return (
    <div id="top" className="studio-grid-bg flex min-h-screen flex-col">
      <TopBar
        activeView={activeView}
        onSelectView={selectView}
        onOpenResume={setActiveResumeId}
      />

      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 pb-24 pt-6 sm:px-6 sm:pt-8 lg:px-8 lg:pb-12">
        {activeView === 'overview' && (
          <OverviewView
            onOpenResume={setActiveResumeId}
            onSelectView={selectView}
            onInspectProject={setInspectedProject}
            onAskAbout={openBotWithOptionalPrompt}
          />
        )}

        {activeView === 'projects' && (
          <ProjectsView
            onInspectProject={setInspectedProject}
            onAskAbout={(prompt) => openBotWithOptionalPrompt(prompt)}
          />
        )}

        {activeView === 'askmybot' && (
          <BotView
            chatState={chatState}
            queuedPrompt={queuedPrompt}
            onQueuedPromptHandled={() => setQueuedPrompt(null)}
            composerRef={composerRef}
            onOpenResume={setActiveResumeId}
            onTriggerPrompt={(prompt) => openBotWithOptionalPrompt(prompt)}
          />
        )}

        {activeView === 'activity' && (
          <ActivityView onAskAbout={(prompt) => openBotWithOptionalPrompt(prompt)} />
        )}

        {activeView === 'contact' && <ContactView onOpenResume={setActiveResumeId} />}
      </main>

      <footer
        className="hidden border-t lg:block"
        style={{
          backgroundColor: 'var(--bg-deep)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div
          className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-8 py-4 font-mono text-xs"
          style={{ color: 'var(--text-muted)' }}
        >
          <span>
            © 2027 {PROFILE.name} · @{PROFILE.handle} · {PROFILE.role}
          </span>
          <span>
            GitHub &amp; LeetCode heatmaps · FastAPI RAG backend in{' '}
            <code style={{ color: 'var(--accent-lime)' }}>askmybot/</code>
          </span>
        </div>
      </footer>

      {/* Mini alive floating companion on secondary tabs so AskMyBot is always one tap away */}
      {activeView !== 'overview' && activeView !== 'askmybot' && (
        <BotCompanion variant="mini" onOpenBot={(prompt) => openBotWithOptionalPrompt(prompt)} />
      )}

      <MobileBottomDock activeView={activeView} onSelectView={selectView} />

      <ProjectDossierModal
        project={inspectedProject}
        onClose={() => setInspectedProject(null)}
        onAskAbout={(prompt) => openBotWithOptionalPrompt(prompt)}
      />

      <ResumeModal
        activeResumeId={activeResumeId}
        onSelectResume={setActiveResumeId}
        onClose={() => setActiveResumeId(null)}
      />
    </div>
  );
}
