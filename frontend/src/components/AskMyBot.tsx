import {
  ArrowUpRight,
  Bot,
  Check,
  Code,
  Copy,
  Database,
  FileText,
  Maximize2,
  Minimize2,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Square,
  Terminal,
  User,
} from 'lucide-react';
import {
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from 'react';
import { PROMPT_SUGGESTIONS, type ResumeDocument } from '../data/profile';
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

interface AskMyBotProps {
  queuedPrompt: { id: number; text: string } | null;
  onQueuedPromptHandled: () => void;
  composerRef: RefObject<HTMLTextAreaElement | null>;
  onOpenResume: (id: ResumeDocument['id']) => void;
}

const DEFAULT_PIPELINE: PipelineStep[] = [
  { id: 'query', label: 'Query Parse', detail: 'Intent + history window' },
  { id: 'retrieve', label: 'RAG Retriever', detail: 'Resume + repo chunks' },
  { id: 'model', label: 'Fine-Tuned LLM', detail: 'LoRA adapter (Phase 2)' },
  { id: 'cite', label: 'Grounded Reply', detail: 'Source citations attached' },
];

const STARTER_HIGHLIGHTS = [
  {
    title: 'Full-Stack vs Mobile',
    detail: 'Compare Chinmoy’s backend/web & Flutter/Android stacks',
    prompt: 'Compare Chinmoy’s Full-Stack/Backend and Mobile skill sets.',
  },
  {
    title: 'Nirvighna internship',
    detail: '60+ REST APIs, SSE/FCM, Riverpod 2.x, Razorpay',
    prompt: 'Tell me about Chinmoy’s internship at Nirvighna Services.',
  },
  {
    title: 'Soft skills & leadership',
    detail: 'BLOCKVERSE coordination, ownership & testing habits',
    prompt: 'What are Chinmoy’s soft skills and leadership experience?',
  },
  {
    title: 'Education & contact',
    detail: 'AKGEC ’28, email, GitHub, LinkedIn & resume PDFs',
    prompt: 'Where does Chinmoy study and how can I reach him?',
  },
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
  const [showPipeline, setShowPipeline] = useState(false);
  const [showApiSpec, setShowApiSpec] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [lastMode, setLastMode] = useState<'demo-rag' | 'live-fastapi'>('demo-rag');
  const [selectedSource, setSelectedSource] = useState<SourceCitation | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const hasConversation = messages.length > 1 || isLoading;

  // Detect live FastAPI + Qdrant backend automatically on mount
  useEffect(() => {
    let active = true;
    void checkBackendHealth().then((health) => {
      if (!active || !health?.ok) return;
      setLastMode('live-fastapi');
      setPipeline([
        { id: 'query', label: 'Query Parse', detail: 'Intent + history window' },
        {
          id: 'retrieve',
          label: health.qdrantConnected ? 'Qdrant Hybrid RAG' : 'Lexical RAG',
          detail: health.qdrantConnected
            ? `${health.collectionPoints} vectors indexed`
            : 'Local chunk fallback',
        },
        {
          id: 'model',
          label: health.groqConfigured ? 'Groq LLM' : 'Extractive Fallback',
          detail: health.groqConfigured ? health.model : 'Set GROQ_API_KEY',
        },
        { id: 'cite', label: 'Citations', detail: 'Verified resume refs' },
      ]);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hasConversation) return;
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isLoading, hasConversation]);

  useEffect(() => {
    if (!queuedPrompt) return;
    const text = queuedPrompt.text;
    onQueuedPromptHandled();
    void submitPrompt(text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queuedPrompt?.id]);

  useEffect(() => {
    if (!isLoading) {
      setActiveStage(-1);
      return;
    }
    setActiveStage(0);
    const t1 = window.setTimeout(() => setActiveStage(1), 110);
    const t2 = window.setTimeout(() => setActiveStage(2), 230);
    const t3 = window.setTimeout(() => setActiveStage(3), 340);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [isLoading]);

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

      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId(),
          role: 'assistant',
          content: result.answer,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          sources: result.sources,
          mode: result.mode,
          latencyMs: result.latencyMs,
        },
      ]);
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setMessages((prev) => [
          ...prev,
          {
            id: createMessageId(),
            role: 'assistant',
            content:
              'Request interrupted. Try again, or verify whether the FastAPI server in `askmybot/` is running.',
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
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setIsLoading(false);
    setSelectedSource(null);
    setMessages([getInitialBotMessage()]);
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
      id="askmybot"
      className="scroll-mt-20"
      aria-labelledby="askmybot-heading"
    >
      <div className="brutal-card overflow-hidden">
        {/* Header Bar (Secondary Lime accent) */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b-2 px-4 py-3 sm:px-5"
          style={{
            backgroundColor: 'var(--accent-secondary)',
            color: 'var(--accent-secondary-ink)',
            borderColor: 'var(--border-ink)',
          }}
        >
          <div className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] border-2"
              style={{
                backgroundColor: '#141413',
                color: '#C8F135',
                borderColor: '#141413',
              }}
              aria-hidden="true"
            >
              <Terminal className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="askmybot-heading" className="font-mono text-sm font-bold tracking-tight">
                  askmybot
                </h2>
                <span
                  className="inline-flex items-center gap-1.5 rounded-[4px] border-[1.5px] px-2 py-0.5 font-mono text-xs font-semibold"
                  style={{
                    backgroundColor:
                      lastMode === 'live-fastapi' ? 'var(--status-bg)' : '#FFFDF7',
                    color: lastMode === 'live-fastapi' ? 'var(--status-ink)' : '#141413',
                    borderColor: '#141413',
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor:
                        lastMode === 'live-fastapi' ? 'var(--status-dot)' : '#FF5E3A',
                    }}
                    aria-hidden="true"
                  />
                  {lastMode === 'live-fastapi' ? 'Live FastAPI' : 'Demo RAG'}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-xs" style={{ color: '#262622' }}>
                Ask deeper questions about roles, architecture &amp; soft skills
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onOpenResume('fullstack')}
              aria-label="Open resume PDFs"
              className="brutal-focus inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border-2 px-2.5 py-1.5 font-mono text-xs font-semibold"
              style={{
                backgroundColor: '#FFFDF7',
                color: '#141413',
                borderColor: '#141413',
              }}
            >
              <FileText className="h-3.5 w-3.5" strokeWidth={2} />
              <span className="hidden sm:inline">PDFs</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPipeline((v) => !v)}
              aria-label="Toggle RAG pipeline inspector"
              aria-pressed={showPipeline}
              className="brutal-focus inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border-2 px-2.5 py-1.5 font-mono text-xs font-semibold"
              style={{
                backgroundColor: showPipeline ? '#141413' : '#FFFDF7',
                color: showPipeline ? '#C8F135' : '#141413',
                borderColor: '#141413',
              }}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={2} />
              <span className="hidden sm:inline">Pipeline</span>
            </button>

            <button
              type="button"
              onClick={() => setShowApiSpec((v) => !v)}
              aria-label="Toggle API contract specification"
              aria-pressed={showApiSpec}
              className="brutal-focus inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border-2 px-2.5 py-1.5 font-mono text-xs font-semibold"
              style={{
                backgroundColor: showApiSpec ? '#141413' : '#FFFDF7',
                color: showApiSpec ? '#C8F135' : '#141413',
                borderColor: '#141413',
              }}
            >
              <Code className="h-3.5 w-3.5" strokeWidth={2} />
              <span className="hidden sm:inline">API</span>
            </button>

            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              aria-label={isExpanded ? 'Collapse chat height' : 'Expand chat height'}
              title={isExpanded ? 'Standard height' : 'Expand height'}
              className="brutal-focus inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] border-2"
              style={{
                backgroundColor: '#FFFDF7',
                color: '#141413',
                borderColor: '#141413',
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
              className="brutal-focus inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] border-2"
              style={{
                backgroundColor: '#FFFDF7',
                color: '#141413',
                borderColor: '#141413',
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Collapsible RAG Pipeline Inspector */}
        {showPipeline && (
          <div
            className="border-b-2 px-4 py-3 sm:px-5"
            style={{
              backgroundColor: 'var(--bg-inset)',
              borderColor: 'var(--border-ink)',
            }}
          >
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {pipeline.map((step, idx) => {
                const isLit = isLoading && activeStage === idx;
                return (
                  <div
                    key={step.id}
                    className="rounded-[5px] border-2 px-3 py-2 transition-colors"
                    style={{
                      backgroundColor: isLit ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: isLit ? 'var(--accent-primary-ink)' : 'var(--text-primary)',
                      borderColor: 'var(--border-ink)',
                    }}
                  >
                    <div className="flex items-center justify-between font-mono text-xs font-semibold">
                      <span className="tabular-nums">0{idx + 1}</span>
                      <span>{isLit ? 'active' : 'ready'}</span>
                    </div>
                    <div className="mt-1 text-[13px] font-bold">{step.label}</div>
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
          </div>
        )}

        {/* Collapsible FastAPI Contract */}
        {showApiSpec && (
          <div
            className="border-b-2 px-4 py-3 sm:px-5"
            style={{
              backgroundColor: 'var(--bg-header)',
              borderColor: 'var(--border-ink)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                FastAPI contract ({API_CONTRACT_EXAMPLE.endpoint})
              </span>
              <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                env: VITE_API_URL
              </span>
            </div>
            <pre
              className="custom-scroll mt-2 overflow-x-auto rounded-[5px] border-2 p-3 font-mono text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              {JSON.stringify(API_CONTRACT_EXAMPLE, null, 2)}
            </pre>
          </div>
        )}

        {/* Conversation Feed — compact when idle with useful starter cards */}
        <div
          ref={scrollRef}
          className={`custom-scroll flex flex-col gap-4 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5 ${
            isExpanded
              ? 'h-[560px]'
              : hasConversation
                ? 'max-h-[420px] min-h-[240px]'
                : 'h-auto'
          }`}
          style={{ backgroundColor: 'var(--bg-surface)' }}
          aria-live="polite"
        >
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`msg-enter flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <span
                  className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] border-2"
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
                    className="mb-1 flex items-center gap-2 font-mono text-xs"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {isUser ? 'You' : 'AskMyBot'}
                    </span>
                    <span className="tabular-nums">{msg.timestamp}</span>
                    {!isUser && typeof msg.latencyMs === 'number' && msg.latencyMs > 0 && (
                      <span className="tabular-nums">· {msg.latencyMs}ms</span>
                    )}
                  </div>

                  <div
                    className="rounded-[6px] border-2 px-4 py-3 text-sm leading-relaxed"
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
                      <FormattedMessage content={msg.content} />
                    )}
                  </div>

                  {!isUser && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {msg.sources?.map((src) => {
                        const isSelected = selectedSource?.id === src.id;
                        return (
                          <button
                            key={src.id}
                            type="button"
                            onClick={() =>
                              setSelectedSource((prev) => (prev?.id === src.id ? null : src))
                            }
                            className="brutal-focus inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border-[1.5px] px-2 py-1 font-mono text-xs transition-colors"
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
                            <span>{src.label}</span>
                            <span className="tabular-nums font-semibold">
                              {Math.round(src.score * 100)}%
                            </span>
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => void handleCopy(msg.id, msg.content)}
                        aria-label="Copy response text"
                        className="brutal-focus inline-flex cursor-pointer items-center gap-1 rounded-[4px] border-[1.5px] px-2 py-1 font-mono text-xs"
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

          {/* Intentional "Try asking" highlights when chat is fresh — eliminates dead space */}
          {!hasConversation && (
            <div className="mt-1">
              <p
                className="mb-2.5 font-mono text-xs font-semibold"
                style={{ color: 'var(--text-muted)' }}
              >
                Try asking about
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {STARTER_HIGHLIGHTS.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => void submitPrompt(item.prompt)}
                    className="brutal-focus group flex cursor-pointer items-start justify-between gap-3 rounded-[6px] border-2 px-3.5 py-3 text-left transition-transform hover:-translate-y-0.5"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-ink)',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    <div className="min-w-0">
                      <div
                        className="text-[13.5px] font-bold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.title}
                      </div>
                      <p
                        className="mt-0.5 text-xs leading-snug"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {item.detail}
                      </p>
                    </div>
                    <ArrowUpRight
                      className="mt-0.5 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={2}
                      style={{ color: 'var(--text-primary)' }}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Skeleton typing state */}
          {isLoading && (
            <div className="msg-enter flex gap-3" role="status" aria-label="AskMyBot is thinking">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] border-2"
                style={{
                  backgroundColor: 'var(--accent-secondary)',
                  color: 'var(--accent-secondary-ink)',
                  borderColor: 'var(--border-ink)',
                }}
                aria-hidden="true"
              >
                <Bot className="h-4 w-4" strokeWidth={2} />
              </span>
              <div
                className="flex w-64 max-w-[78%] flex-col gap-2 rounded-[6px] border-2 px-4 py-3"
                style={{
                  backgroundColor: 'var(--bg-inset)',
                  borderColor: 'var(--border-ink)',
                }}
              >
                <span className="font-mono text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {pipeline[Math.max(activeStage, 0)]?.label ?? 'Retrieving context'}…
                </span>
                <div className="typing-bar h-2.5 w-full rounded-[2px]" style={{ backgroundColor: 'var(--border-subtle)' }} />
                <div className="typing-bar h-2.5 w-4/5 rounded-[2px]" style={{ backgroundColor: 'var(--border-subtle)', animationDelay: '150ms' }} />
              </div>
            </div>
          )}
        </div>

        {/* Source Preview Drawer */}
        {selectedSource && (
          <div
            className="flex items-start justify-between gap-3 border-t-2 px-4 py-3 sm:px-5"
            style={{
              backgroundColor: 'var(--accent-secondary)',
              color: 'var(--accent-secondary-ink)',
              borderColor: 'var(--border-ink)',
            }}
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold">
                <span>Source: {selectedSource.label}</span>
                <span>({selectedSource.section})</span>
                <span className="tabular-nums">
                  match {Math.round(selectedSource.score * 100)}%
                </span>
              </div>
              <p className="mt-1 text-[13px] leading-snug">{selectedSource.snippet}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedSource(null)}
              aria-label="Close source citation preview"
              className="brutal-focus shrink-0 cursor-pointer rounded-[4px] border-2 px-2.5 py-1 font-mono text-xs font-semibold"
              style={{
                backgroundColor: '#FFFDF7',
                color: '#141413',
                borderColor: '#141413',
              }}
            >
              Close
            </button>
          </div>
        )}

        {/* Suggestion Pill Strip — horizontally scrollable on mobile */}
        <div
          className="border-t-2 px-4 py-3 sm:px-5"
          style={{
            backgroundColor: 'var(--bg-inset)',
            borderColor: 'var(--border-ink)',
          }}
        >
          <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {PROMPT_SUGGESTIONS.map((item) => (
              <button
                key={item.label}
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

        {/* Composer — exact matching heights + unmistakable active state & focus ring */}
        <form
          onSubmit={handleSubmit}
          className="border-t-2 p-4 sm:p-5"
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
                placeholder="Ask about projects or roles…"
                className="brutal-focus block h-12 w-full resize-none overflow-hidden whitespace-nowrap rounded-[5px] border-2 px-3.5 py-2.5 text-[13px] leading-6 placeholder:opacity-80 sm:text-sm"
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
            className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-xs"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>Enter to send · Shift+Enter for new line</span>
            <span>
              {lastMode === 'live-fastapi'
                ? 'Live FastAPI · Qdrant RAG + Groq'
                : 'Demo fallback · start askmybot/ for live RAG'}
            </span>
          </div>
        </form>
      </div>
    </section>
  );
}
