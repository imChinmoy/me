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

function renderInlineFormatted(line: string) {
  const cleaned = line.replace(/\*\*/g, (m) => m);
  const tokens = cleaned.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('**') && tok.endsWith('**')) {
      const inner = tok.slice(2, -2);
      return (
        <strong key={i} className="font-bold">
          {inner.replace(/`/g, '')}
        </strong>
      );
    }
    if (tok.startsWith('`') && tok.endsWith('`')) {
      return (
        <code
          key={i}
          className="rounded-[3px] border px-1 py-0.5 font-mono text-[12px]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    // Strip stray single backticks left inside formatted chunks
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
            <div key={idx} className="flex items-start gap-2">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-[1px]"
                style={{ backgroundColor: 'currentColor', opacity: 0.65 }}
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
  // Collapsed by default so the conversation itself owns the spotlight
  const [showPipeline, setShowPipeline] = useState(false);
  const [showApiSpec, setShowApiSpec] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [lastMode, setLastMode] = useState<'demo-rag' | 'live-fastapi'>('demo-rag');
  const [selectedSource, setSelectedSource] = useState<SourceCitation | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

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
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isLoading]);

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

  return (
    <section
      id="askmybot"
      className="scroll-mt-20"
      aria-label="AskMyBot interactive portfolio assistant"
    >
      <div className="brutal-centerpiece overflow-hidden">
        {/* Contrasting Acid-Lime Header Bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] px-4 py-3 sm:px-5"
          style={{
            backgroundColor: 'var(--accent-lime)',
            color: 'var(--accent-lime-ink)',
            borderColor: 'var(--border-ink)',
          }}
        >
          <div className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-[5px] border-2"
              style={{
                backgroundColor: '#141413',
                color: '#C8F135',
                borderColor: '#141413',
              }}
            >
              <Terminal className="h-4.5 w-4.5" strokeWidth={2.2} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-mono text-sm font-bold tracking-tight">askmybot</h2>
                <span
                  className="inline-flex items-center gap-1 rounded-[3px] border-[1.5px] px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                  style={{
                    backgroundColor: lastMode === 'live-fastapi' ? '#2A9D5C' : '#FFFDF6',
                    color: lastMode === 'live-fastapi' ? '#FFFFFF' : '#141413',
                    borderColor: '#141413',
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: lastMode === 'live-fastapi' ? '#C8F135' : '#FF5E3A',
                    }}
                  />
                  {lastMode === 'live-fastapi' ? 'Live FastAPI' : 'Demo RAG'}
                </span>
              </div>
              <div className="font-mono text-[11px] opacity-85">
                Grounded in Chinmoy’s Full-Stack &amp; Mobile resumes
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onOpenResume('fullstack')}
              className="brutal-focus inline-flex cursor-pointer items-center gap-1 rounded-[4px] border-2 px-2.5 py-1 font-mono text-[11px] font-semibold"
              style={{
                backgroundColor: '#FFFDF6',
                color: '#141413',
                borderColor: '#141413',
              }}
            >
              <FileText className="h-3 w-3" strokeWidth={2} />
              <span className="hidden sm:inline">PDFs</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPipeline((v) => !v)}
              className="brutal-focus inline-flex cursor-pointer items-center gap-1 rounded-[4px] border-2 px-2.5 py-1 font-mono text-[11px] font-semibold"
              style={{
                backgroundColor: showPipeline ? '#141413' : '#FFFDF6',
                color: showPipeline ? '#C8F135' : '#141413',
                borderColor: '#141413',
              }}
              aria-pressed={showPipeline}
            >
              <SlidersHorizontal className="h-3 w-3" strokeWidth={2} />
              <span className="hidden sm:inline">Pipeline</span>
            </button>

            <button
              type="button"
              onClick={() => setShowApiSpec((v) => !v)}
              className="brutal-focus inline-flex cursor-pointer items-center gap-1 rounded-[4px] border-2 px-2.5 py-1 font-mono text-[11px] font-semibold"
              style={{
                backgroundColor: showApiSpec ? '#141413' : '#FFFDF6',
                color: showApiSpec ? '#C8F135' : '#141413',
                borderColor: '#141413',
              }}
              aria-pressed={showApiSpec}
            >
              <Code className="h-3 w-3" strokeWidth={2} />
              <span className="hidden sm:inline">API</span>
            </button>

            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              aria-label={isExpanded ? 'Collapse chat height' : 'Expand chat height'}
              title={isExpanded ? 'Standard height' : 'Expand height'}
              className="brutal-focus inline-flex cursor-pointer items-center justify-center rounded-[4px] border-2 p-1.5"
              style={{
                backgroundColor: '#FFFDF6',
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
              className="brutal-focus inline-flex cursor-pointer items-center justify-center rounded-[4px] border-2 p-1.5"
              style={{
                backgroundColor: '#FFFDF6',
                color: '#141413',
                borderColor: '#141413',
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Collapsible RAG + Fine-Tuning Pipeline Strip */}
        {showPipeline && (
          <div
            className="border-b-2 px-4 py-3 sm:px-5"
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
                    className="rounded-[5px] border-2 px-3 py-2 transition-colors"
                    style={{
                      backgroundColor: isLit ? 'var(--accent-marigold)' : 'var(--bg-surface)',
                      color: isLit ? 'var(--accent-marigold-ink)' : 'var(--text-primary)',
                      borderColor: 'var(--border-ink)',
                    }}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] font-semibold">
                      <span className="tabular-nums opacity-75">0{idx + 1}</span>
                      <span>{isLit ? 'active' : 'ready'}</span>
                    </div>
                    <div className="mt-1 text-xs font-bold">{step.label}</div>
                    <div
                      className="mt-0.5 truncate font-mono text-[10px]"
                      style={{ color: isLit ? '#141413' : 'var(--text-muted)' }}
                    >
                      {step.detail}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Collapsible FastAPI Contract Preview */}
        {showApiSpec && (
          <div
            className="border-b-2 px-4 py-3 sm:px-5"
            style={{
              backgroundColor: 'var(--bg-header)',
              borderColor: 'var(--border-ink)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                FastAPI contract ({API_CONTRACT_EXAMPLE.endpoint})
              </span>
              <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                env: VITE_API_URL
              </span>
            </div>
            <pre
              className="custom-scroll mt-2 overflow-x-auto rounded-[5px] border-2 p-3 font-mono text-[11px] leading-relaxed"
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

        {/* Conversation Feed */}
        <div
          ref={scrollRef}
          className={`custom-scroll flex flex-col gap-4 overflow-y-auto px-4 py-5 sm:px-5 ${
            isExpanded ? 'h-[600px]' : 'h-[370px] sm:h-[420px]'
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
                    backgroundColor: isUser ? 'var(--accent-cobalt)' : 'var(--accent-marigold)',
                    color: isUser ? 'var(--accent-cobalt-ink)' : 'var(--accent-marigold-ink)',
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
                  className={`flex max-w-[85%] flex-col sm:max-w-[78%] ${
                    isUser ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className="mb-1 flex items-center gap-2 font-mono text-[10px]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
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
                      backgroundColor: isUser ? 'var(--accent-cobalt)' : 'var(--bg-inset)',
                      color: isUser ? 'var(--accent-cobalt-ink)' : 'var(--text-primary)',
                      borderColor: 'var(--border-ink)',
                      boxShadow: isUser
                        ? '3px 3px 0 0 var(--shadow-color)'
                        : '2px 2px 0 0 var(--shadow-color)',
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
                            className="brutal-focus inline-flex cursor-pointer items-center gap-1 rounded-[4px] border px-2 py-0.5 font-mono text-[10px] transition-colors"
                            style={{
                              backgroundColor: isSelected
                                ? 'var(--accent-lime)'
                                : 'var(--bg-surface)',
                              color: isSelected
                                ? 'var(--accent-lime-ink)'
                                : 'var(--text-secondary)',
                              borderColor: isSelected
                                ? 'var(--border-ink)'
                                : 'var(--border-subtle)',
                            }}
                          >
                            <Database className="h-2.5 w-2.5" strokeWidth={2} />
                            <span>{src.label}</span>
                            <span className="tabular-nums opacity-75">
                              {Math.round(src.score * 100)}%
                            </span>
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => void handleCopy(msg.id, msg.content)}
                        aria-label="Copy response"
                        className="brutal-focus inline-flex cursor-pointer items-center gap-1 rounded-[4px] border px-2 py-0.5 font-mono text-[10px]"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="h-2.5 w-2.5" strokeWidth={2.2} />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-2.5 w-2.5" strokeWidth={1.8} />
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
            <div className="msg-enter flex gap-3">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] border-2"
                style={{
                  backgroundColor: 'var(--accent-marigold)',
                  color: 'var(--accent-marigold-ink)',
                  borderColor: 'var(--border-ink)',
                }}
              >
                <Bot className="h-4 w-4" strokeWidth={2} />
              </span>
              <div
                className="inline-flex items-center gap-2 rounded-[6px] border-2 px-4 py-3 font-mono text-xs"
                style={{
                  backgroundColor: 'var(--bg-inset)',
                  borderColor: 'var(--border-ink)',
                  color: 'var(--text-secondary)',
                }}
              >
                <span>{pipeline[Math.max(activeStage, 0)]?.label ?? 'Thinking'}</span>
                <span
                  className="cursor-blink inline-block h-3.5 w-2"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Source Preview Drawer */}
        {selectedSource && (
          <div
            className="flex items-start justify-between gap-3 border-t-2 px-4 py-2.5 sm:px-5"
            style={{
              backgroundColor: 'var(--accent-marigold)',
              color: 'var(--accent-marigold-ink)',
              borderColor: 'var(--border-ink)',
            }}
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold">
                <span>Source: {selectedSource.label}</span>
                <span className="opacity-75">({selectedSource.section})</span>
                <span className="tabular-nums opacity-75">
                  match {Math.round(selectedSource.score * 100)}%
                </span>
              </div>
              <p className="mt-1 text-xs leading-snug">{selectedSource.snippet}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedSource(null)}
              className="brutal-focus shrink-0 cursor-pointer rounded-[4px] border-[1.5px] px-2 py-0.5 font-mono text-[10px] font-semibold"
              style={{
                backgroundColor: '#FFFDF6',
                color: '#141413',
                borderColor: '#141413',
              }}
            >
              Close
            </button>
          </div>
        )}

        {/* Starter Prompt Chips */}
        <div
          className="border-t-2 px-4 py-2.5 sm:px-5"
          style={{
            backgroundColor: 'var(--bg-inset)',
            borderColor: 'var(--border-ink)',
          }}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {PROMPT_SUGGESTIONS.map((item) => (
              <button
                key={item.label}
                type="button"
                disabled={isLoading}
                onClick={() => void submitPrompt(item.prompt)}
                className="brutal-chip brutal-chip-interactive disabled:opacity-50"
              >
                <span className="opacity-65">{item.category}</span>
                <span className="font-semibold">{item.label}</span>
                <ArrowUpRight className="h-3 w-3 opacity-70" strokeWidth={2} />
              </button>
            ))}
          </div>
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="border-t-2 p-4 sm:p-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-ink)',
          }}
        >
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <label htmlFor="askmybot-input" className="sr-only">
                Ask AskMyBot about Chinmoy
              </label>
              <textarea
                id="askmybot-input"
                ref={composerRef}
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about Nirvighna, Kairos, OrderUp, Ixia, Irys, skills, or contact..."
                className="brutal-focus w-full resize-none rounded-[6px] border-2 px-3.5 py-2.5 text-sm leading-snug placeholder:opacity-60"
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
                className="brutal-btn h-[46px] shrink-0 px-5 text-sm"
                style={{
                  backgroundColor: 'var(--bg-inset)',
                  color: 'var(--text-primary)',
                }}
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="brutal-btn h-[46px] shrink-0 px-5 text-sm"
                style={{
                  backgroundColor: input.trim() ? 'var(--accent-primary)' : 'var(--bg-inset)',
                  color: input.trim() ? 'var(--accent-primary-ink)' : 'var(--text-muted)',
                }}
              >
                <span>Send</span>
                <Send className="h-4 w-4" strokeWidth={2.1} />
              </button>
            )}
          </div>

          <div
            className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>Enter to send · Shift+Enter for new line</span>
            <span>
              {lastMode === 'live-fastapi'
                ? 'Connected to FastAPI · Qdrant RAG + Groq'
                : 'Demo fallback · start askmybot/ API for live RAG'}
            </span>
          </div>
        </form>
      </div>
    </section>
  );
}
