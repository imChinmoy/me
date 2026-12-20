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
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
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

interface AskMyBotProps {
  queuedPrompt: { id: number; text: string } | null;
  onQueuedPromptHandled: () => void;
  composerRef: RefObject<HTMLTextAreaElement | null>;
  onOpenResume: (id: ResumeDocument['id']) => void;
}

const DEFAULT_PIPELINE: PipelineStep[] = [
  { id: 'query', label: 'Query Parse', detail: 'Intent + history' },
  { id: 'retrieve', label: 'RAG Retriever', detail: 'Resume + repo chunks' },
  { id: 'model', label: 'Groq LLM', detail: 'openai/gpt-oss-120b' },
  { id: 'cite', label: 'Citations', detail: 'Verified refs' },
];

// Single concise row of 5 suggestions — no duplicate card wall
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
        <strong key={i} className="font-bold">
          {tok.slice(2, -2).replace(/`/g, '')}
        </strong>
      );
    }
    if (tok.startsWith('`') && tok.endsWith('`')) {
      return (
        <code
          key={i}
          className="rounded-[3px] border px-1 py-0.5 font-mono text-xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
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
        if (!line.trim()) {
          return <div key={idx} className="h-1" />;
        }
        const bulletMatch = line.match(/^\s*[-*•]\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={idx} className="flex items-start gap-2.5">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-[1px]"
                style={{ backgroundColor: 'currentColor', opacity: 0.7 }}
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
        y: -5,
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
    <span ref={dotsRef} className="inline-flex items-center gap-1" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          data-typing-dot
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: 'var(--text-primary)' }}
        />
      ))}
    </span>
  );
}

export function AskMyBot({
  queuedPrompt,
  onQueuedPromptHandled,
  composerRef,
  onOpenResume,
}: AskMyBotProps) {
  const [messages, setMessages] = useState<ChatMessageRecord[]>(() => [getInitialBotMessage()]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeStage, setActiveStage] = useState<number>(-1);
  const [pipeline, setPipeline] = useState<PipelineStep[]>(DEFAULT_PIPELINE);
  const [showDetails, setShowDetails] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [lastMode, setLastMode] = useState<'demo-rag' | 'live-fastapi'>('demo-rag');
  const [selectedSource, setSelectedSource] = useState<SourceCitation | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revealMsgId, setRevealMsgId] = useState<string | null>(null);
  const [isTalking, setIsTalking] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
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
        y: 10,
        scale: 0.96,
        stagger: 0.045,
        duration: 0.28,
        trigger: '[data-suggestion-row]',
        start: 'top 92%',
      });
    },
    { scope: sectionRef }
  );

  // Detect live FastAPI + Qdrant backend automatically on mount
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

    const reduced = prefersReducedMotion();
    if (resetIconRef.current && !reduced) {
      gsap.fromTo(
        resetIconRef.current,
        { rotation: 0 },
        { rotation: 360, duration: DURATION.base, ease: EASE.out, overwrite: 'auto' }
      );
    }

    const feed = scrollRef.current;
    if (feed && messages.length > 1 && !reduced) {
      gsap.to(feed.children, {
        opacity: 0,
        y: -8,
        duration: 0.18,
        stagger: 0.02,
        ease: EASE.press,
        onComplete: () => {
          setMessages([getInitialBotMessage()]);
          setRevealMsgId(null);
          setPipeline(DEFAULT_PIPELINE);
          gsap.set(feed.children, { clearProps: 'opacity,transform' });
          composerRef.current?.focus();
        },
      });
      return;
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
      className="scroll-mt-20"
      aria-labelledby="askmybot-heading"
    >
      <div ref={panelRef} className="brutal-spotlight overflow-hidden">
        {/* Clean, minimal dynamic header */}
        <div
          className="flex items-center justify-between gap-3 border-b-2 px-4 py-3.5 sm:px-6"
          style={{
            backgroundColor: 'var(--accent-secondary)',
            color: 'var(--accent-secondary-ink)',
            borderColor: 'var(--border-ink)',
          }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-ink)',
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
                fallback={
                  <Terminal
                    className={`h-4 w-4 ${isLoading ? 'typing-bar' : ''}`}
                    strokeWidth={2.2}
                  />
                }
              />
            </span>
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <h2 id="askmybot-heading" className="font-mono text-sm font-bold tracking-tight sm:text-[15px]">
                AskMyBot
              </h2>
              <span
                className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] px-2.5 py-0.5 font-mono text-xs font-semibold"
                style={{
                  backgroundColor:
                    lastMode === 'live-fastapi' ? 'var(--status-bg)' : 'var(--bg-surface)',
                  color:
                    lastMode === 'live-fastapi' ? 'var(--status-ink)' : 'var(--text-primary)',
                  borderColor: 'var(--border-ink)',
                }}
              >
                <span
                  className="status-breathe h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor:
                      lastMode === 'live-fastapi' ? 'var(--status-dot)' : 'var(--accent-primary)',
                  }}
                  aria-hidden="true"
                />
                {lastMode === 'live-fastapi' ? 'Live RAG' : 'Demo'}
              </span>
            </div>
          </div>

          {/* Only 2 quiet circular utility controls */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleToggleExpand}
              aria-label={isExpanded ? 'Collapse chat height' : 'Expand chat height'}
              title={isExpanded ? 'Standard height' : 'Expand height'}
              className="brutal-focus inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 transition-transform hover:scale-105 active:scale-95"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-ink)',
              }}
            >
              {isExpanded ? (
                <Minimize2 className="h-3.5 w-3.5" strokeWidth={2} />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" strokeWidth={2} />
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset conversation"
              title="Reset chat"
              className="brutal-focus inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 transition-transform hover:scale-105 active:scale-95"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-ink)',
              }}
            >
              <RotateCcw ref={resetIconRef} className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Focused conversation feed */}
        <div
          ref={scrollRef}
          className={`custom-scroll flex flex-col gap-4 overflow-y-auto px-4 py-4 sm:px-5 ${
            isExpanded
              ? 'h-[520px]'
              : hasConversation
                ? 'max-h-[400px] min-h-[180px]'
                : 'h-auto'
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
                  className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2"
                  style={{
                    backgroundColor: isUser ? 'var(--text-primary)' : 'var(--accent-secondary)',
                    color: isUser ? 'var(--bg-surface)' : 'var(--accent-secondary-ink)',
                    borderColor: 'var(--border-ink)',
                  }}
                  aria-hidden="true"
                >
                  {isUser ? (
                    <User className="h-4 w-4" strokeWidth={2} />
                  ) : (
                    <Bot className="h-4 w-4" strokeWidth={2} />
                  )}
                </span>

                <div
                  className={`flex max-w-[88%] flex-col sm:max-w-[80%] ${
                    isUser ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`border-2 px-4 py-3 text-sm leading-relaxed ${
                      isUser ? 'bubble-user' : 'bubble-bot'
                    }`}
                    style={{
                      backgroundColor: isUser ? 'var(--accent-primary)' : 'var(--bg-inset)',
                      color: isUser ? 'var(--accent-primary-ink)' : 'var(--text-primary)',
                      borderColor: 'var(--border-ink)',
                      boxShadow: 'var(--shadow-sm)',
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

                  {/* Show sources & copy ONLY on real replies (not the welcome greeting) */}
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
                            className="brutal-focus inline-flex cursor-pointer items-center gap-1 rounded-full border-[1.5px] px-2.5 py-0.5 font-mono text-xs transition-colors"
                            style={{
                              backgroundColor: isSelected
                                ? 'var(--accent-secondary)'
                                : 'var(--bg-surface)',
                              color: isSelected
                                ? 'var(--accent-secondary-ink)'
                                : 'var(--text-secondary)',
                              borderColor: isSelected
                                ? 'var(--border-ink)'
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
                        className="brutal-focus inline-flex cursor-pointer items-center gap-1 rounded-full border-[1.5px] px-2.5 py-0.5 font-mono text-xs"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="h-3 w-3" strokeWidth={2.2} />
                            <span>Copied</span>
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
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2"
                style={{
                  backgroundColor: 'var(--accent-secondary)',
                  color: 'var(--accent-secondary-ink)',
                  borderColor: 'var(--border-ink)',
                }}
                aria-hidden="true"
              >
                <RiveSlot
                  src="/rive/askmybot-avatar.riv"
                  artboard="BotAvatar"
                  stateMachine="BotState"
                  inputName="mode"
                  inputValue={1}
                  width={18}
                  height={18}
                  fallback={<Bot className="h-4 w-4" strokeWidth={2} />}
                />
              </span>
              <div
                className="bubble-bot inline-flex items-center gap-3 border-2 px-4 py-3"
                style={{
                  backgroundColor: 'var(--bg-inset)',
                  borderColor: 'var(--border-ink)',
                }}
              >
                <RiveSlot
                  src="/rive/typing-indicator.riv"
                  artboard="TypingDots"
                  stateMachine="TypingState"
                  inputName="isTyping"
                  inputValue={true}
                  width={36}
                  height={18}
                  fallback={<TypingDots />}
                />
              </div>
            </div>
          )}
        </div>

        {/* Source Preview Drawer (only when user clicks a citation pill) */}
        {selectedSource && (
          <div
            className="flex items-start justify-between gap-3 border-t-2 px-4 py-2.5 sm:px-5"
            style={{
              backgroundColor: 'var(--accent-secondary)',
              color: 'var(--accent-secondary-ink)',
              borderColor: 'var(--border-ink)',
            }}
          >
            <div className="min-w-0">
              <div className="font-mono text-xs font-bold">
                {selectedSource.label} · {Math.round(selectedSource.score * 100)}%
              </div>
              <p className="mt-0.5 text-[13px] leading-snug">{selectedSource.snippet}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedSource(null)}
              aria-label="Close source preview"
              className="brutal-focus shrink-0 cursor-pointer rounded-[4px] border-2 px-2 py-0.5 font-mono text-xs font-semibold"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-ink)',
              }}
            >
              Close
            </button>
          </div>
        )}

        {/* Single crisp row of 5 quick prompts */}
        <div
          data-suggestion-row
          className="border-t px-4 py-2.5 sm:px-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-divider)',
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
                className="brutal-chip brutal-chip-interactive brutal-focus shrink-0"
              >
                <span className="font-semibold">{item.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              </button>
            ))}
          </div>
        </div>

        {/* Clean Composer */}
        <form
          onSubmit={handleSubmit}
          className="border-t-2 p-4 sm:px-5 sm:py-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-ink)',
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
                placeholder="Ask me anything…"
                className="brutal-focus block h-12 w-full resize-none overflow-hidden whitespace-nowrap rounded-full border-2 px-5 py-2.5 text-[13px] leading-6 placeholder:opacity-80 sm:text-sm"
                style={{
                  backgroundColor: 'var(--bg-inset)',
                  borderColor: 'var(--border-ink)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            {isLoading ? (
              <button
                type="button"
                onClick={handleStop}
                className="brutal-btn brutal-btn-neutral brutal-focus h-12 shrink-0 px-5"
                aria-label="Stop response generation"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={!canSend}
                className={`brutal-btn brutal-focus h-12 shrink-0 px-5 ${
                  canSend ? 'brutal-btn-primary' : 'brutal-btn-neutral'
                }`}
                style={
                  !canSend
                    ? {
                        backgroundColor: 'var(--bg-inset)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-muted)',
                      }
                    : undefined
                }
              >
                <span>Send</span>
                <Send className="h-4 w-4 shrink-0" strokeWidth={2.2} />
              </button>
            )}
          </div>

          <div
            className="mt-2 flex items-center justify-between gap-2 font-mono text-xs"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>Enter to send</span>
            <button
              type="button"
              onClick={() => setShowDetails((v) => !v)}
              className="brutal-focus cursor-pointer rounded-sm underline underline-offset-4 hover:opacity-85"
              style={{ color: 'var(--text-muted)' }}
              aria-expanded={showDetails}
            >
              {showDetails ? 'Hide tech details' : 'How it works'}
            </button>
          </div>
        </form>

        {/* Quiet, optional Pipeline + API Spec drawer (hidden by default) */}
        {showDetails && (
          <div
            className="border-t-2 px-4 py-4 sm:px-5"
            style={{
              backgroundColor: 'var(--bg-inset)',
              borderColor: 'var(--border-ink)',
            }}
          >
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
              {pipeline.map((step, idx) => {
                const isLit = isLoading && activeStage === idx;
                return (
                  <div
                    key={step.id}
                    className="rounded-[5px] border-2 px-3 py-2"
                    style={{
                      backgroundColor: isLit ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: isLit ? 'var(--accent-primary-ink)' : 'var(--text-primary)',
                      borderColor: 'var(--border-ink)',
                    }}
                  >
                    <div className="font-mono text-xs font-semibold">0{idx + 1} · {step.label}</div>
                    <div
                      className="mt-0.5 truncate font-mono text-xs"
                      style={{ color: isLit ? 'var(--accent-primary-ink)' : 'var(--text-muted)' }}
                    >
                      {step.detail}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                Endpoint: <code>{API_CONTRACT_EXAMPLE.endpoint}</code>
              </span>
              <button
                type="button"
                onClick={() => onOpenResume('fullstack')}
                className="brutal-focus cursor-pointer font-mono text-xs font-semibold underline underline-offset-2"
                style={{ color: 'var(--text-primary)' }}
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
