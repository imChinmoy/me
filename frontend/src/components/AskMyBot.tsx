import {
  ArrowUpRight,
  Bot,
  Check,
  Copy,
  Database,
  Maximize2,
  Minimize2,
  RotateCcw,
  Send,
  Square,
  Terminal,
  User,
} from 'lucide-react';
import {
  type Dispatch,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
  type SetStateAction,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { type ResumeDocument } from '../data/profile';
import {
  DURATION,
  EASE,
  Flip,
  gsap,
  prefersReducedMotion,
  staggerIn,
  useGSAP,
} from '../lib/motion';
import {
  API_CONTRACT_EXAMPLE,
  type ChatMessageRecord,
  type PipelineStep,
  type SourceCitation,
  checkBackendHealth,
  createMessageId,
  getInitialBotMessage,
  sendChatMessage,
} from '../services/chatApi';
import { RiveSlot } from './rive/RiveSlot';
import { HoldToConfirmButton, MagneticButton } from './ui/TactileUI';

export interface SharedChatState {
  messages: ChatMessageRecord[];
  setMessages: Dispatch<SetStateAction<ChatMessageRecord[]>>;
  pipeline: PipelineStep[];
  setPipeline: Dispatch<SetStateAction<PipelineStep[]>>;
  lastMode: 'demo-rag' | 'live-fastapi';
  setLastMode: Dispatch<SetStateAction<'demo-rag' | 'live-fastapi'>>;
  selectedSource: SourceCitation | null;
  setSelectedSource: Dispatch<SetStateAction<SourceCitation | null>>;
}

interface AskMyBotProps {
  chatState: SharedChatState;
  queuedPrompt: { id: number; text: string } | null;
  onQueuedPromptHandled: () => void;
  composerRef: RefObject<HTMLTextAreaElement | null>;
  onOpenResume: (id: ResumeDocument['id']) => void;
  compact?: boolean;
  hideSectionHeading?: boolean;
  onOpenFullConsole?: () => void;
}

export const DEFAULT_PIPELINE: PipelineStep[] = [
  { id: 'query', label: 'Query Parse', detail: 'Intent + history' },
  { id: 'retrieve', label: 'RAG Retriever', detail: 'Resume + repo chunks' },
  { id: 'model', label: 'Groq LLM', detail: 'openai/gpt-oss-120b' },
  { id: 'cite', label: 'Citations', detail: 'Verified refs' },
];

const QUICK_PROMPTS = [
  { label: 'Internship', prompt: 'Tell me about Chinmoy’s internship at Nirvighna Services.' },
  { label: 'Kairos', prompt: 'Break down the Kairos project (SIH 2026) in detail.' },
  { label: 'Skills', prompt: 'Compare Chinmoy’s Full-Stack/Backend and Mobile skill sets.' },
  { label: 'Soft skills', prompt: 'What are Chinmoy’s soft skills and leadership experience?' },
  { label: 'Contact', prompt: 'Where does Chinmoy study and how can I reach him?' },
];

function renderInlineFormatted(line: string) {
  const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('**') && tok.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-white">
          {tok.slice(2, -2).replace(/`/g, '')}
        </strong>
      );
    }
    if (tok.startsWith('`') && tok.endsWith('`')) {
      return (
        <code
          key={i}
          className="rounded-md border px-1.5 py-0.5 font-mono text-xs"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.06)',
            borderColor: 'var(--border-strong)',
            color: 'var(--accent-lime)',
          }}
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <span key={i}>{tok.replace(/`([^`]*)`/g, '$1')}</span>;
  });
}

function FormattedMessage({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="flex flex-col gap-1.5 break-words">
      {lines.map((raw, idx) => {
        const line = raw.trimEnd();
        if (!line.trim()) return <div key={idx} className="h-1" />;
        const bulletMatch = line.match(/^\s*[-*•]\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={idx} className="flex items-start gap-2.5">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: 'var(--accent-lime)' }}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">{renderInlineFormatted(bulletMatch[1])}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInlineFormatted(line)}</p>;
      })}
    </div>
  );
}

function ProgressiveBotMessage({
  content,
  animate,
  onDone,
}: {
  content: string;
  animate: boolean;
  onDone?: () => void;
}) {
  const [visibleChars, setVisibleChars] = useState(() =>
    animate && !prefersReducedMotion() ? 0 : content.length
  );
  const onDoneRef = useRef(onDone);
  const finishedRef = useRef(!animate || prefersReducedMotion());

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (!animate || finishedRef.current || prefersReducedMotion()) return;
    let current = 0;
    const step = Math.max(4, Math.ceil(content.length / 28));
    const timer = window.setInterval(() => {
      current = Math.min(content.length, current + step);
      setVisibleChars(current);
      if (current >= content.length) {
        window.clearInterval(timer);
        finishedRef.current = true;
        onDoneRef.current?.();
      }
    }, 18);
    return () => window.clearInterval(timer);
  }, [animate, content]);

  const shown =
    !animate || finishedRef.current || prefersReducedMotion()
      ? content
      : content.slice(0, visibleChars);
  return <FormattedMessage content={shown} />;
}

function TypingDots() {
  const dotsRef = useRef<HTMLSpanElement | null>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.to('[data-typing-dot]', {
        y: -4,
        duration: 0.34,
        stagger: 0.1,
        repeat: -1,
        yoyo: true,
        ease: 'power2.inOut',
      });
    },
    { scope: dotsRef }
  );

  return (
    <span ref={dotsRef} className="inline-flex items-center gap-1.5" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          data-typing-dot
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: 'var(--accent-lime)' }}
        />
      ))}
    </span>
  );
}

export function AskMyBot({
  chatState,
  queuedPrompt,
  onQueuedPromptHandled,
  composerRef,
  onOpenResume,
  compact = false,
  hideSectionHeading = false,
  onOpenFullConsole,
}: AskMyBotProps) {
  const {
    messages,
    setMessages,
    pipeline,
    setPipeline,
    lastMode,
    setLastMode,
    selectedSource,
    setSelectedSource,
  } = chatState;
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeStage, setActiveStage] = useState<number>(-1);
  const [showDetails, setShowDetails] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revealMsgId, setRevealMsgId] = useState<string | null>(null);
  const [isTalking, setIsTalking] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const handledQueuedIdRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const resetIconRef = useRef<SVGSVGElement | null>(null);
  const flipExpandRef = useRef<Flip.FlipState | null>(null);

  const hasConversation = messages.length > 1 || isLoading;
  const botRiveMode = isLoading ? 1 : isTalking ? 2 : 0;

  const handleRevealDone = useCallback(() => {
    setIsTalking(false);
    setRevealMsgId(null);
  }, []);

  useGSAP(
    () => {
      staggerIn('[data-suggestion-pill]', {
        y: 8,
        scale: 0.97,
        stagger: 0.04,
        duration: 0.25,
        trigger: '[data-suggestion-row]',
        start: 'top 92%',
      });
    },
    { scope: sectionRef }
  );

  useEffect(() => {
    let active = true;
    void checkBackendHealth().then((health) => {
      if (!active || !health?.ok) return;
      setLastMode('live-fastapi');
      setPipeline([
        { id: 'query', label: 'Query Parse', detail: 'Intent + history' },
        {
          id: 'retrieve',
          label: health.qdrantConnected ? 'Qdrant Hybrid RAG' : 'Lexical RAG',
          detail: health.qdrantConnected
            ? `${health.collectionPoints} vectors`
            : 'Local fallback',
        },
        {
          id: 'model',
          label: health.groqConfigured ? 'Groq LLM' : 'Fallback',
          detail: health.groqConfigured ? health.model : 'Set GROQ_API_KEY',
        },
        { id: 'cite', label: 'Citations', detail: 'Verified refs' },
      ]);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hasConversation) return;
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, isLoading, hasConversation]);

  useEffect(() => {
    if (!queuedPrompt) return;
    if (handledQueuedIdRef.current === queuedPrompt.id) return;
    handledQueuedIdRef.current = queuedPrompt.id;
    const text = queuedPrompt.text;
    onQueuedPromptHandled();
    void submitPrompt(text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queuedPrompt?.id]);

  useEffect(() => {
    if (!isLoading) return;
    const t0 = window.setTimeout(() => setActiveStage(0), 0);
    const t1 = window.setTimeout(() => setActiveStage(1), 110);
    const t2 = window.setTimeout(() => setActiveStage(2), 230);
    const t3 = window.setTimeout(() => setActiveStage(3), 340);
    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [isLoading]);

  const handleToggleExpand = () => {
    if (panelRef.current && !prefersReducedMotion()) {
      flipExpandRef.current = Flip.getState(
        [panelRef.current, scrollRef.current].filter(Boolean) as Element[]
      );
    }
    setIsExpanded((v) => !v);
  };

  useLayoutEffect(() => {
    const state = flipExpandRef.current;
    if (!state) return;
    flipExpandRef.current = null;
    Flip.from(state, {
      duration: DURATION.base,
      ease: EASE.out,
      nested: true,
      prune: true,
    });
  }, [isExpanded]);

  async function submitPrompt(rawText: string) {
    const text = rawText.trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessageRecord = {
      id: createMessageId(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSelectedSource(null);
    setIsLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const result = await sendChatMessage(text, nextHistory, controller.signal);
      setPipeline(result.pipeline);
      setLastMode(result.mode);

      const replyId = createMessageId();
      setRevealMsgId(replyId);
      setIsTalking(true);
      setMessages((prev) => [
        ...prev,
        {
          id: replyId,
          role: 'assistant',
          content: result.answer,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          sources: result.sources,
          mode: result.mode,
          latencyMs: result.latencyMs,
        },
      ]);
      window.setTimeout(() => setIsTalking(false), 1200);
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setMessages((prev) => [
          ...prev,
          {
            id: createMessageId(),
            role: 'assistant',
            content: 'Request interrupted. Please try again.',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            mode: 'demo-rag',
          },
        ]);
      }
    } finally {
      setIsLoading(false);
      abortRef.current = null;
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitPrompt(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitPrompt(input);
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setIsLoading(false);
    setActiveStage(-1);
    setIsTalking(false);
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setIsLoading(false);
    setActiveStage(-1);
    setIsTalking(false);
    setSelectedSource(null);

    if (resetIconRef.current && !prefersReducedMotion()) {
      gsap.fromTo(
        resetIconRef.current,
        { rotation: 0 },
        { rotation: 360, duration: DURATION.base, ease: EASE.out, overwrite: 'auto' }
      );
    }

    setMessages([getInitialBotMessage()]);
    setRevealMsgId(null);
    setPipeline(DEFAULT_PIPELINE);
    composerRef.current?.focus();
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const canSend = input.trim().length > 0;

  return (
    <section
      ref={sectionRef}
      id="askmybot"
      className="scroll-mt-24"
      aria-labelledby="askmybot-heading"
    >
      {!hideSectionHeading && (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p
              className="font-mono text-xs font-semibold uppercase tracking-[0.14em]"
              style={{ color: 'var(--accent-lime)' }}
            >
              Interactive RAG Console
            </p>
            <h2
              id="askmybot-heading"
              className="font-marker marker-glow mt-1 text-3xl tracking-tight text-white sm:text-4xl"
            >
              AskMyBot
            </h2>
          </div>
          <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
            Grounded on resumes &amp; shipped repos
          </span>
        </div>
      )}

      <div
        ref={panelRef}
        className="studio-card overflow-hidden"
        style={{
          borderColor: 'rgba(124, 255, 107, 0.22)',
          boxShadow: '0 24px 60px -24px rgba(0, 0, 0, 0.78)',
        }}
      >
        {/* Studio Console Header */}
        <div
          className="flex items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-6"
          style={{
            backgroundColor: '#131823',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
              style={{
                backgroundColor: 'rgba(124, 255, 107, 0.12)',
                borderColor: 'rgba(124, 255, 107, 0.35)',
                color: 'var(--accent-lime)',
              }}
              aria-hidden="true"
            >
              <RiveSlot
                src="/rive/askmybot-avatar.riv"
                artboard="BotAvatar"
                stateMachine="BotState"
                inputName="mode"
                inputValue={botRiveMode}
                width={20}
                height={20}
                fallback={<Terminal className="h-4 w-4" strokeWidth={2.2} />}
              />
            </span>
            <div className="flex min-w-0 flex-wrap items-center gap-2.5">
              <span className="font-mono text-sm font-bold text-white">askmybot // console</span>
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold"
                style={{
                  backgroundColor: 'rgba(124, 255, 107, 0.1)',
                  borderColor: 'rgba(124, 255, 107, 0.32)',
                  color: 'var(--accent-lime)',
                }}
              >
                <span
                  className="status-pulse h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent-acid)' }}
                  aria-hidden="true"
                />
                {lastMode === 'live-fastapi' ? 'Live FastAPI RAG' : 'Demo Mode'}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {onOpenFullConsole ? (
              <button
                type="button"
                onClick={onOpenFullConsole}
                aria-label="Open full AskMyBot console"
                title="Open full console"
                className="studio-chip studio-chip-interactive studio-focus py-1.5 text-[11px]"
              >
                <span>Expand</span>
                <ArrowUpRight className="h-3 w-3" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleToggleExpand}
                aria-label={isExpanded ? 'Collapse chat height' : 'Expand chat height'}
                title={isExpanded ? 'Standard height' : 'Expand height'}
                className="pill-btn pill-btn-dark studio-focus h-8 w-8 p-0"
              >
                {isExpanded ? (
                  <Minimize2 className="h-3.5 w-3.5" strokeWidth={2} />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" strokeWidth={2} />
                )}
              </button>
            )}

            <HoldToConfirmButton
              compact
              holdMs={700}
              tone="danger"
              idleLabel="Reset"
              holdingLabel="Hold..."
              confirmedLabel="Cleared"
              ariaLabel="Hold to reset conversation"
              title="Hold to reset chat"
              icon={<RotateCcw ref={resetIconRef} className="h-3.5 w-3.5" strokeWidth={2} />}
              onConfirm={handleReset}
            />
          </div>
        </div>

        {/* Message Feed */}
        <div
          ref={scrollRef}
          className={`custom-scroll flex flex-col gap-4 overflow-y-auto px-4 py-4 sm:px-5 ${
            compact
              ? 'h-[260px] sm:h-[290px]'
              : isExpanded
                ? 'h-[540px]'
                : hasConversation
                  ? 'h-[420px]'
                  : 'h-[360px]'
          }`}
          style={{ backgroundColor: 'var(--bg-surface)' }}
          aria-live="polite"
        >
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            const isWelcome = msg.id === 'welcome-msg';
            return (
              <div
                key={msg.id}
                className={`msg-enter flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <span
                  className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border"
                  style={{
                    backgroundColor: isUser ? 'var(--accent-lime)' : 'var(--bg-surface-2)',
                    color: isUser ? '#070B13' : 'var(--accent-lime)',
                    borderColor: isUser ? 'var(--accent-lime)' : 'var(--border-strong)',
                  }}
                  aria-hidden="true"
                >
                  {isUser ? (
                    <User className="h-4 w-4" strokeWidth={2.2} />
                  ) : (
                    <Bot className="h-4 w-4" strokeWidth={2} />
                  )}
                </span>

                <div
                  className={`flex max-w-[88%] flex-col sm:max-w-[78%] ${
                    isUser ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`px-4 py-3 text-sm leading-relaxed ${
                      isUser ? 'bubble-user font-semibold' : 'bubble-bot border'
                    }`}
                    style={{
                      backgroundColor: isUser ? 'var(--accent-lime)' : 'var(--bg-surface-2)',
                      color: isUser ? '#070B13' : 'var(--text-secondary)',
                      borderColor: isUser ? 'transparent' : 'var(--border-subtle)',
                    }}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                    ) : (
                      <ProgressiveBotMessage
                        content={msg.content}
                        animate={msg.id === revealMsgId}
                        onDone={handleRevealDone}
                      />
                    )}
                  </div>

                  {!isUser && !isWelcome && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {msg.sources?.slice(0, 3).map((src) => {
                        const isSelected = selectedSource?.id === src.id;
                        return (
                          <button
                            key={src.id}
                            type="button"
                            onClick={() =>
                              setSelectedSource((prev) => (prev?.id === src.id ? null : src))
                            }
                            className="studio-focus inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] transition-colors"
                            style={{
                              backgroundColor: isSelected
                                ? 'rgba(124, 255, 107, 0.14)'
                                : 'rgba(255, 255, 255, 0.04)',
                              color: isSelected ? 'var(--accent-lime)' : 'var(--text-muted)',
                              borderColor: isSelected
                                ? 'var(--border-lime)'
                                : 'var(--border-subtle)',
                            }}
                          >
                            <Database className="h-3 w-3 shrink-0" strokeWidth={2} />
                            <span>{src.label.split(' · ')[0]}</span>
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => void handleCopy(msg.id, msg.content)}
                        aria-label="Copy response text"
                        className="studio-focus inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] transition-colors hover:text-white"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.04)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="h-3 w-3" strokeWidth={2.2} style={{ color: 'var(--accent-lime)' }} />
                            <span style={{ color: 'var(--accent-lime)' }}>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" strokeWidth={1.8} />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="msg-enter flex gap-3" role="status" aria-label="AskMyBot is thinking">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border"
                style={{
                  backgroundColor: 'var(--bg-surface-2)',
                  color: 'var(--accent-lime)',
                  borderColor: 'var(--border-lime)',
                }}
                aria-hidden="true"
              >
                <Bot className="h-4 w-4" strokeWidth={2} />
              </span>
              <div
                className="bubble-bot inline-flex items-center gap-3 border px-4 py-3"
                style={{
                  backgroundColor: 'var(--bg-surface-2)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <TypingDots />
              </div>
            </div>
          )}
        </div>

        {/* Source Preview Drawer */}
        {selectedSource && (
          <div
            className="flex items-start justify-between gap-3 border-t px-4 py-3 sm:px-6"
            style={{
              backgroundColor: 'rgba(124, 255, 107, 0.08)',
              borderColor: 'var(--border-lime)',
            }}
          >
            <div className="min-w-0">
              <div className="font-mono text-xs font-bold" style={{ color: 'var(--accent-lime)' }}>
                {selectedSource.label} · {Math.round(selectedSource.score * 100)}%
              </div>
              <p className="mt-0.5 text-[13px] leading-snug text-white/90">
                {selectedSource.snippet}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedSource(null)}
              className="studio-chip studio-focus shrink-0 cursor-pointer"
            >
              Close
            </button>
          </div>
        )}

        {/* Quick Prompt Pills */}
        <div
          data-suggestion-row
          className="border-t px-4 py-3 sm:px-6"
          style={{
            backgroundColor: '#131823',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {QUICK_PROMPTS.map((item) => (
              <button
                key={item.label}
                data-suggestion-pill
                type="button"
                disabled={isLoading}
                onClick={() => void submitPrompt(item.prompt)}
                className="studio-chip studio-chip-interactive studio-focus shrink-0"
              >
                <span className="font-semibold">{item.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              </button>
            ))}
          </div>
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="border-t p-4 sm:px-6 sm:py-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-stretch gap-2.5">
            <div className="min-w-0 flex-1">
              <label htmlFor="askmybot-input" className="sr-only">
                Ask AskMyBot a question about Chinmoy
              </label>
              <textarea
                id="askmybot-input"
                ref={composerRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about Kairos, OrderUp, internship experience, or tech stack..."
                className="studio-input block h-12 w-full resize-none overflow-hidden whitespace-nowrap rounded-full px-5 py-3 text-sm leading-6"
              />
            </div>

            {isLoading ? (
              <button
                type="button"
                onClick={handleStop}
                className="pill-btn pill-btn-dark studio-focus h-12 shrink-0 px-5"
                aria-label="Stop response generation"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>Stop</span>
              </button>
            ) : (
              <MagneticButton
                type="submit"
                disabled={!canSend}
                className={`pill-btn studio-focus h-12 shrink-0 px-5 ${
                  canSend ? 'pill-btn-lime' : 'pill-btn-dark'
                }`}
              >
                <span>Send</span>
                <Send className="h-4 w-4 shrink-0" strokeWidth={2.2} />
              </MagneticButton>
            )}
          </div>

          <div
            className="mt-2.5 flex items-center justify-between gap-2 font-mono text-xs"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>Press Enter to send</span>
            <button
              type="button"
              onClick={() => setShowDetails((v) => !v)}
              className="studio-focus cursor-pointer rounded-sm underline underline-offset-4 transition-colors hover:text-white"
              aria-expanded={showDetails}
            >
              {showDetails ? 'Hide pipeline' : 'How it works'}
            </button>
          </div>
        </form>

        {/* Optional Pipeline Spec Drawer */}
        {showDetails && (
          <div
            className="border-t px-4 py-4 sm:px-6"
            style={{
              backgroundColor: 'var(--bg-deep)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
              {pipeline.map((step, idx) => {
                const isLit = isLoading && activeStage === idx;
                return (
                  <div
                    key={step.id}
                    className="rounded-xl border px-3.5 py-2.5"
                    style={{
                      backgroundColor: isLit
                        ? 'rgba(124, 255, 107, 0.14)'
                        : 'var(--bg-surface)',
                      borderColor: isLit ? 'var(--accent-lime)' : 'var(--border-subtle)',
                    }}
                  >
                    <div
                      className="font-mono text-xs font-bold"
                      style={{ color: isLit ? 'var(--accent-lime)' : '#F4F7F5' }}
                    >
                      0{idx + 1} · {step.label}
                    </div>
                    <div
                      className="mt-0.5 truncate font-mono text-[11px]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {step.detail}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <span style={{ color: 'var(--text-muted)' }}>
                Endpoint:{' '}
                <code style={{ color: 'var(--accent-lime)' }}>
                  {API_CONTRACT_EXAMPLE.endpoint}
                </code>
              </span>
              <button
                type="button"
                onClick={() => onOpenResume('fullstack')}
                className="studio-focus cursor-pointer font-semibold underline underline-offset-4 hover:opacity-85"
                style={{ color: 'var(--accent-lime)' }}
              >
                View source resumes
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
