import React, { useState, useMemo, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import WorkspaceHeader from '../Shell/WorkspaceHeader';
import gwenAvatar from '../../assets/gwen-avatar.svg';

const STARTER_PROMPTS = [
  {
    label: 'Live GitHub repositories',
    prompt: "What are Shivam's live GitHub repositories and recent projects?",
    isGuard: false,
  },
  {
    label: 'OrchestratorFlow & RL/MARL',
    prompt: 'Tell me about OrchestratorFlow and Shivam’s RL/MARL research.',
    isGuard: false,
  },
  {
    label: 'Availability & background',
    prompt: 'What is Shivam’s educational background and current role availability?',
    isGuard: false,
  },
];

function classifySourceType(sourceName = '') {
  const lower = sourceName.toLowerCase();
  if (lower.includes('github') || lower.includes('repo') || lower.includes('/')) {
    return 'github';
  }
  return 'research';
}

export default function ChatWorkspace({
  onNavigate,
  messages = [],
  isLoading,
  isWakingUp,
  activeTool,
  error,
  suggestions = [],
  suggestionsVisible = false,
  onSendMessage,
  onStopStreaming,
  onRetry,
  onRegenerate,
  onFeedback,
  onResetThread,
  groupedSessions = {},
  currentSessionId,
  onSelectSession,
  onDeleteSession,
  onClearHistory,
  liveProfile = null,
  statusText = 'Connecting...',
}) {
  const [inputValue, setInputValue] = useState('');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [sourceSearch, setSourceSearch] = useState('');
  const [highlightedId, setHighlightedId] = useState(null);
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState('chat');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const chatEndRef = useRef(null);
  const textareaRef = useRef(null);
  const prevEvidenceCountRef = useRef(0);

  useEffect(() => {
    if (messages.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages.length, isLoading]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [inputValue]);

  const highlightSource = (targetId) => {
    setEvidenceOpen(true);
    setHighlightedId(targetId);
    setMobileTab('evidence');
    setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 50);
  };

  // Build evidence cards exclusively from the latest assistant message's server-returned sources/chunks
  const activeEvidence = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      const m = messages[i];
      if (m.role === 'assistant') {
        const srcs = m.sources || [];
        const chunks = m.retrieved_chunks || [];
        if (srcs.length === 0 && chunks.length === 0) {
          if (m.isStreaming) continue;
          return [];
        }

        // Merge retrieved_chunks excerpts with sources metadata when both exist
        const items = srcs.length ? srcs : chunks;
        return items.map((item, idx) => {
          const matchingChunk = chunks[idx] || {};
          const title = item.source || matchingChunk.source || `Source ${idx + 1}`;
          const section = item.section || matchingChunk.section || 'Indexed Knowledge';
          const rawScore =
            typeof item.score === 'number'
              ? item.score
              : typeof matchingChunk.score === 'number'
              ? matchingChunk.score
              : null;
          const snippet =
            item.excerpt ||
            matchingChunk.excerpt ||
            item.text ||
            item.content ||
            `Retrieved section “${section}” from ${title}.`;
          const type = classifySourceType(title);

          return {
            id: `source-${idx + 1}`,
            index: idx + 1,
            type,
            title,
            isMonoTitle: title.includes('/') || title.endsWith('.md') || title.endsWith('.py'),
            subtitle: section,
            score: rawScore !== null ? `${rawScore.toFixed(2)} match` : 'Grounded',
            excerpt: snippet,
            footerLeft: type === 'github' ? 'Live GitHub' : 'Knowledge Base',
            footerRight: 'Server Retrieved',
          };
        });
      }
    }
    return [];
  }, [messages]);

  const filteredEvidence = useMemo(() => {
    const q = sourceSearch.trim().toLowerCase();
    return activeEvidence.filter((card) => {
      const matchType = sourceFilter === 'all' || card.type === sourceFilter;
      const matchText =
        !q ||
        card.title.toLowerCase().includes(q) ||
        card.subtitle.toLowerCase().includes(q) ||
        card.excerpt.toLowerCase().includes(q);
      return matchType && matchText;
    });
  }, [activeEvidence, sourceFilter, sourceSearch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || isLoading) return;
    setInputValue('');
    onSendMessage(trimmed);
  };

  const handleChipClick = (prompt) => {
    if (isLoading) return;
    onSendMessage(prompt);
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const resetButton = (
    <button
      id="new-inquiry-btn"
      type="button"
      onClick={onResetThread}
      aria-label="Reset thread"
      className="inline-flex items-center justify-center gap-gutter-xs p-2 sm:px-3.5 sm:py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-[0.98] transition-colors transition-transform duration-state-change ease-state-change"
    >
      <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
        refresh
      </span>
      <span className="font-label text-label-md hidden sm:inline">Reset thread</span>
    </button>
  );

  const sessionGroups = Object.entries(groupedSessions || {});
  const hasEvidence = activeEvidence.length > 0;
  const showEvidencePanel = evidenceOpen && hasEvidence;

  useEffect(() => {
    if (activeEvidence.length > 0 && prevEvidenceCountRef.current === 0) {
      setEvidenceOpen(true);
    } else if (activeEvidence.length === 0) {
      setEvidenceOpen(false);
    }
    prevEvidenceCountRef.current = activeEvidence.length;
  }, [activeEvidence.length]);

  const headerActions = (
    <div className="flex items-center gap-1.5 sm:gap-gutter-sm">
      {hasEvidence && (
        <button
          type="button"
          onClick={() => {
            setEvidenceOpen((prev) => {
              const next = !prev;
              if (next) setMobileTab('evidence');
              else setMobileTab('chat');
              return next;
            });
          }}
          aria-pressed={showEvidencePanel}
          aria-label={showEvidencePanel ? 'Hide Sources' : `Show Sources (${activeEvidence.length})`}
          className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-[0.98] transition-colors transition-transform duration-state-change ease-state-change ${
            showEvidencePanel
              ? 'bg-light-secondary-container text-light-on-secondary-container border-light-outline-variant'
              : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
          }`}
        >
          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
            {showEvidencePanel ? 'right_panel_close' : 'right_panel_open'}
          </span>
          <span className="font-label text-label-sm sm:text-label-md tabular-nums">
            {showEvidencePanel ? (
              <>
                <span className="sm:hidden">Hide</span>
                <span className="hidden sm:inline">Hide Sources</span>
              </>
            ) : (
              `Sources (${activeEvidence.length})`
            )}
          </span>
        </button>
      )}
      {resetButton}
    </div>
  );

  return (
    <div className="h-[100dvh] overflow-hidden flex flex-col bg-light-surface text-light-on-surface font-body">
      <WorkspaceHeader
        activeView="chat"
        onNavigate={onNavigate}
        statusText={statusText}
        statusOk={Boolean(liveProfile)}
        actionButton={headerActions}
        onToggleHistory={() => setHistoryOpen((prev) => !prev)}
      />

      {/* Main Studio: Smoothly transitions between centered chat and 58/42 split when sources panel slides in/out */}
      <main className="flex-1 min-h-0 max-w-7xl w-full mx-auto flex flex-col lg:flex-row overflow-hidden">
        {/* LEFT PANE: Active Q&A Chat Stream */}
        <section
          aria-label="Conversation with Gwen"
          className={`flex-1 min-w-0 h-full min-h-0 overflow-hidden flex flex-col justify-between px-3 sm:px-6 py-2.5 sm:py-4 gap-2 sm:gap-gutter-md transition-all duration-300 ease-surface-enter ${
            showEvidencePanel && mobileTab === 'evidence' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div
            className={`h-full min-h-0 flex flex-col justify-between gap-2 sm:gap-gutter-md transition-all duration-300 ease-surface-enter ${
              showEvidencePanel ? 'w-full' : 'max-w-4xl mx-auto w-full'
            }`}
          >
          {/* Candidate Context Strip (compact 1-line on mobile) */}
          <div className="shrink-0 rounded-md bg-light-surface-container-low border border-light-outline-variant px-3 py-1.5 sm:px-4 sm:py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 sm:gap-gutter-sm min-w-0">
              <span
                className="material-symbols-outlined text-title-sm sm:text-title-md text-light-primary shrink-0"
                aria-hidden="true"
              >
                school
              </span>
              <p className="font-body text-body-sm text-light-on-surface truncate">
                {liveProfile?.role || 'AI/ML Engineer · RL/MARL Researcher'}
                <span className="hidden sm:inline">
                  {' '}
                  · {liveProfile?.location || 'Ghaziabad, Delhi NCR'}
                </span>
              </p>
            </div>
            <span
              role="status"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success text-on-success shrink-0"
            >
              <span className="font-label text-[10px] sm:text-label-sm">
                <span className="sm:hidden">Open to roles</span>
                <span className="hidden sm:inline">
                  {liveProfile?.availability || 'Open to AI/ML & Research roles'}
                </span>
              </span>
            </span>
          </div>

          {/* Conversation Messages Stream */}
          <div id="chat-stream" className="flex-1 min-h-0 overflow-y-auto pr-1 sm:pr-2 flex flex-col gap-5 sm:gap-gutter-xl py-1 sm:py-2">
            {messages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 gap-gutter-md animate-surface-enter">
                <img
                  src={gwenAvatar}
                  alt="Gwen AI orbital avatar"
                  className="w-20 h-20 rounded-full border border-light-outline-variant bg-light-surface-container-lowest"
                />
                <div className="max-w-md flex flex-col gap-gutter-xs">
                  <h1 className="font-headline text-headline-md text-light-on-surface">
                    Ask Gwen anything about Shivam Prasad
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    Responses are streamed live from the RAG backend and grounded in Shivam’s
                    indexed knowledge base, portfolio, and public GitHub repositories.
                  </p>
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => {
                if (msg.role === 'user') {
                  return (
                    <div key={msg.id || idx} className="flex justify-end animate-surface-enter">
                      <div className="max-w-lg rounded-md bg-light-surface-container border border-light-outline-variant px-5 py-3.5">
                        <p className="font-body text-body-lg text-light-on-surface text-pretty whitespace-pre-wrap">
                          {msg.content}
                        </p>
                      </div>
                    </div>
                  );
                }

                const sources = msg.sources || [];
                const isLastAssistant = idx === messages.length - 1;
                const scoredSources = sources.filter((s) => typeof s.score === 'number');
                const avgScore =
                  scoredSources.length > 0
                    ? (
                        scoredSources.reduce((sum, s) => sum + s.score, 0) /
                        scoredSources.length
                      ).toFixed(2)
                    : null;

                return (
                  <article
                    key={msg.id || idx}
                    className="flex items-start gap-2.5 sm:gap-gutter-md animate-surface-enter"
                  >
                    <img
                      src={gwenAvatar}
                      alt="Gwen"
                      className="hidden sm:block w-8 h-8 rounded-full border border-light-outline-variant bg-light-surface-container-lowest shrink-0 mt-1"
                    />
                    <div className="flex-1 min-w-0 max-w-prose rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-3 sm:px-5 sm:py-4 flex flex-col gap-3 sm:gap-gutter-md">
                      <div className="flex flex-wrap items-center gap-2 sm:gap-gutter-sm">
                        <img
                          src={gwenAvatar}
                          alt="Gwen"
                          className="sm:hidden w-6 h-6 rounded-full border border-light-outline-variant bg-light-surface-container-lowest shrink-0"
                        />
                        <span className="font-title text-title-sm text-light-on-surface">Gwen</span>
                        {msg.isStreaming ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container">
                            <span className="font-label text-label-sm">
                              {isWakingUp
                                ? 'Waking up backend...'
                                : activeTool || 'Retrieving & generating...'}
                            </span>
                          </span>
                        ) : sources.length > 0 ? (
                          <span
                            role="status"
                            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-success text-on-success"
                          >
                            <span className="font-label text-label-sm">
                              Grounded · {sources.length}{' '}
                              {sources.length === 1 ? 'source' : 'sources'}
                            </span>
                          </span>
                        ) : (
                          <span
                            role="status"
                            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-surface-container-high text-light-on-surface-variant border border-light-outline-variant"
                          >
                            <span className="font-label text-label-sm">Direct response</span>
                          </span>
                        )}

                        {avgScore && !msg.isStreaming && (
                          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                            {avgScore} avg confidence
                          </span>
                        )}
                      </div>

                      <div className="prose prose-sm max-w-none text-body-lg font-body text-light-on-surface prose-headings:font-headline prose-headings:text-light-on-surface prose-headings:mt-4 prose-headings:mb-2 prose-p:my-2 prose-ul:my-2 prose-ul:space-y-2.5 prose-li:my-0 prose-strong:text-light-on-surface prose-strong:font-semibold prose-code:before:content-none prose-code:after:content-none">
                        {msg.isStreaming && !msg.content ? (
                          <div className="flex items-center gap-1.5 py-2" aria-label="Gwen is thinking">
                            <span className="w-2 h-2 rounded-full bg-accent animate-dot-1" />
                            <span className="w-2 h-2 rounded-full bg-accent animate-dot-2" />
                            <span className="w-2 h-2 rounded-full bg-accent animate-dot-3" />
                          </div>
                        ) : (
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                              a: ({ node, ...props }) => (
                                <a
                                  {...props}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-light-tertiary font-medium underline decoration-light-tertiary/40 underline-offset-2 hover:text-light-primary hover:decoration-light-primary transition-colors break-words"
                                />
                              ),
                              code: ({ node, inline, className, children, ...props }) => {
                                const isBlock = className?.includes('language-');
                                if (isBlock) {
                                  return (
                                    <code
                                      {...props}
                                      className="block rounded-md bg-light-surface-container-highest border border-light-outline-variant p-3 font-mono text-mono-sm text-light-on-surface overflow-x-auto"
                                    >
                                      {children}
                                    </code>
                                  );
                                }
                                return (
                                  <code
                                    {...props}
                                    className="inline-block rounded bg-light-surface-container border border-light-outline-variant px-1.5 py-0.5 font-mono text-mono-sm text-light-primary align-baseline"
                                  >
                                    {children}
                                  </code>
                                );
                              },
                            }}
                          >
                            {msg.content}
                          </ReactMarkdown>
                        )}
                      </div>

                      {/* Inline Citation Pills */}
                      {sources.length > 0 && !msg.isStreaming && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-label text-label-sm text-light-on-surface-variant mr-1">
                            Citations:
                          </span>
                          {sources.map((s, sIdx) => (
                            <button
                              key={sIdx}
                              type="button"
                              onClick={() => highlightSource(`source-${sIdx + 1}`)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-light-tertiary text-light-on-tertiary font-mono text-mono-sm tabular-nums hover:bg-light-tertiary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-tertiary transition-colors duration-state-change ease-state-change"
                              aria-label={`Inspect citation ${sIdx + 1}: ${s.source || 'source'}`}
                            >
                              <span>{sIdx + 1}</span>
                              <span className="font-label text-label-sm opacity-90 truncate max-w-[140px]">
                                {s.source || s.section || 'Source'}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Subtle Action Controls */}
                      {!msg.isStreaming && msg.content && (
                        <div className="flex flex-wrap items-center gap-gutter-sm pt-1">
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.id || idx, msg.content)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low font-label text-label-sm transition-colors"
                          >
                            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                              {copiedId === (msg.id || idx) ? 'check' : 'content_copy'}
                            </span>
                            <span>{copiedId === (msg.id || idx) ? 'Copied' : 'Copy'}</span>
                          </button>

                          {isLastAssistant && (
                            <button
                              type="button"
                              onClick={onRegenerate}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low font-label text-label-sm transition-colors"
                            >
                              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                                refresh
                              </span>
                              <span>Regenerate</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onFeedback?.(idx, 'up')}
                            aria-label="Helpful response"
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded font-label text-label-sm transition-colors ${
                              msg.feedback === 'up'
                                ? 'bg-light-secondary-container text-light-on-secondary-container'
                                : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low'
                            }`}
                          >
                            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                              thumb_up
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onFeedback?.(idx, 'down')}
                            aria-label="Unhelpful response"
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded font-label text-label-sm transition-colors ${
                              msg.feedback === 'down'
                                ? 'bg-light-error-container text-light-on-error-container'
                                : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low'
                            }`}
                          >
                            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                              thumb_down
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })
            )}

            {error && (
              <div className="rounded-md bg-light-error-container border border-light-error px-4 py-3 flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-sm text-light-on-error-container">
                  {error}
                </span>
                <button
                  type="button"
                  onClick={onRetry}
                  className="px-3 py-1 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low"
                >
                  Retry
                </button>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Suggested Prompt Chips + Input Composer */}
          <div className="shrink-0 bg-light-surface flex flex-col gap-2 sm:gap-gutter-sm pt-2 sm:pt-3 pb-1 border-t border-light-outline-variant">
            {/* Prompt Chips Row (single horizontal scroll row on mobile) */}
            <div
              className="flex flex-nowrap overflow-x-auto scrollbar-none sm:flex-wrap items-center gap-2 sm:gap-gutter-sm pb-0.5 sm:pb-0"
              role="group"
              aria-label="Suggested questions"
            >
              {suggestionsVisible && suggestions.length > 0
                ? suggestions.map((text, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleChipClick(text)}
                      className="shrink-0 whitespace-nowrap inline-flex items-center gap-gutter-xs px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:border-light-primary hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change"
                    >
                      <span className="font-label text-label-sm sm:text-label-md">{text}</span>
                    </button>
                  ))
                : STARTER_PROMPTS.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => handleChipClick(chip.prompt)}
                      className="shrink-0 whitespace-nowrap inline-flex items-center gap-gutter-xs px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:border-light-primary hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change"
                    >
                      <span className="font-label text-label-sm sm:text-label-md">{chip.label}</span>
                    </button>
                  ))}
            </div>

            {/* Unified Chat Input Bubble */}
            <form
              id="chat-form"
              onSubmit={handleSubmit}
              className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant focus-within:border-light-primary focus-within:ring-1 focus-within:ring-light-primary px-3 py-2 sm:px-4 sm:py-2.5 flex items-end gap-2 sm:gap-gutter-sm transition-colors duration-state-change ease-state-change"
            >
              <label className="flex-1 flex flex-col min-w-0">
                <span className="sr-only">Ask Gwen about Shivam Prasad</span>
                <textarea
                  ref={textareaRef}
                  id="chat-input"
                  rows={1}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                  placeholder="Ask about Shivam's RL research, GitHub repos, or availability..."
                  aria-describedby="composer-hint"
                  className="w-full resize-none border-0 bg-transparent p-0 py-1 text-body-sm sm:text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0 focus:outline-none max-h-36 sm:max-h-40 overflow-y-auto leading-5 sm:leading-6"
                />
              </label>

              {isLoading ? (
                <button
                  type="button"
                  onClick={onStopStreaming}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-light-error text-light-on-error hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error active:scale-[0.98] transition-colors transition-transform duration-state-change ease-state-change shrink-0"
                >
                  <span className="font-label text-label-sm sm:text-label-md">Stop</span>
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    stop
                  </span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-[0.98] transition-colors transition-transform duration-state-change ease-state-change shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <span className="font-label text-label-sm sm:text-label-md">
                    <span className="sm:hidden">Ask</span>
                    <span className="hidden sm:inline">Ask Gwen</span>
                  </span>
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    arrow_upward
                  </span>
                </button>
              )}
            </form>

            <p id="composer-hint" className="hidden sm:block font-body text-body-sm text-light-on-surface-variant">
              Gwen answers exclusively from Shivam’s personal knowledge base, live public GitHub,
              and portfolio write-ups.
            </p>
          </div>
          </div>
        </section>

        {/* RIGHT PANE: Grounding & Source Evidence Panel (smooth slide in/out) */}
        <aside
          aria-label="Grounding and source evidence"
          aria-hidden={!showEvidencePanel}
          className={`h-full min-h-0 overflow-hidden bg-light-surface-container-low flex flex-col gap-gutter-md transition-all duration-300 ease-surface-enter ${
            showEvidencePanel
              ? `${
                  mobileTab === 'chat' ? 'hidden lg:flex' : 'flex flex-1'
                } lg:w-[42%] lg:flex-none px-6 py-4 opacity-100 translate-x-0 lg:border-l border-light-outline-variant`
              : 'hidden lg:flex lg:w-0 lg:flex-none px-0 py-4 opacity-0 translate-x-6 pointer-events-none border-l-0'
          }`}
        >
          <div className="shrink-0 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Grounding &amp; Source Evidence
              </h2>
              <div className="flex items-center gap-gutter-sm">
                <span className="font-mono text-mono-sm text-light-tertiary tabular-nums">
                  {filteredEvidence.length}{' '}
                  {filteredEvidence.length === 1 ? 'cited chunk' : 'cited chunks'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEvidenceOpen(false);
                    setMobileTab('chat');
                  }}
                  aria-label="Hide Grounding and Source Evidence"
                  className="p-1 rounded hover:bg-light-surface-container text-light-on-surface-variant hover:text-light-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
            </div>

            {/* Source Type Filter Chips */}
            <div
              className="flex flex-wrap items-center gap-gutter-xs"
              role="group"
              aria-label="Filter evidence by source type"
            >
              {[
                { id: 'all', label: `All (${activeEvidence.length})` },
                { id: 'research', label: 'Research' },
                { id: 'github', label: 'GitHub' },
              ].map((tab) => {
                const active = sourceFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSourceFilter(tab.id)}
                    className={
                      active
                        ? 'inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant hover:bg-light-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change'
                        : 'inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change'
                    }
                  >
                    <span className="font-label text-label-md">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Search Cited Sources */}
            <label className="flex flex-col gap-gutter-xs">
              <span className="sr-only">Filter cited sources</span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3 pointer-events-none"
                >
                  search
                </span>
                <input
                  id="source-search"
                  type="search"
                  value={sourceSearch}
                  onChange={(e) => setSourceSearch(e.target.value)}
                  placeholder="Filter cited chunks, repos, or papers..."
                  className="w-full rounded bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-3.5 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors duration-state-change ease-state-change"
                />
              </div>
            </label>
          </div>

          {/* Evidence Cards List */}
          <div id="evidence-list" className="flex-1 min-h-0 overflow-y-auto pr-1 flex flex-col gap-gutter-md">
            {filteredEvidence.length === 0 ? (
              <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 text-center">
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {activeEvidence.length === 0
                    ? 'Ask a question to inspect the retrieved chunks and similarity scores returned by the server.'
                    : 'No cited chunks match the current filter.'}
                </p>
              </div>
            ) : (
              filteredEvidence.map((card) => {
                const isHighlighted = highlightedId === card.id;
                return (
                  <article
                    key={card.id}
                    id={card.id}
                    className={`evidence-card rounded-md border p-5 flex flex-col gap-gutter-sm transition-colors duration-state-change ease-state-change ${
                      isHighlighted
                        ? 'border-light-primary bg-light-surface-container animate-cite-highlight'
                        : 'border-light-outline-variant bg-light-surface-container-lowest'
                    }`}
                  >
                    <header className="flex items-start justify-between gap-gutter-sm">
                      <div className="flex items-start gap-gutter-sm min-w-0">
                        <span className="inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full bg-light-tertiary text-light-on-tertiary font-mono text-mono-sm tabular-nums shrink-0 mt-0.5">
                          {card.index}
                        </span>
                        <div className="min-w-0">
                          <h3
                            className={`${
                              card.isMonoTitle
                                ? 'font-mono text-mono-md'
                                : 'font-title text-title-md'
                            } text-light-on-surface break-words`}
                          >
                            {card.title}
                          </h3>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            {card.subtitle}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-mono-sm text-light-tertiary tabular-nums shrink-0">
                        {card.score}
                      </span>
                    </header>
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      {card.excerpt}
                    </p>
                    <footer className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {card.footerLeft}
                      </span>
                      <span className="font-label text-label-sm text-light-tertiary">
                        {card.footerRight}
                      </span>
                    </footer>
                  </article>
                );
              })
            )}
          </div>
        </aside>
      </main>

      {/* Mobile (<1024px) Bottom Tab Bar (only when evidence exists and panel is open) */}
      {showEvidencePanel && (
        <nav
          aria-label="Mobile workspace view"
          className="lg:hidden shrink-0 z-20 flex border-t border-light-outline-variant bg-light-surface pb-[env(safe-area-inset-bottom)]"
        >
        {[
          { id: 'chat', label: 'Chat' },
          { id: 'evidence', label: `Evidence (${activeEvidence.length})` },
        ].map((t) => {
          const active = mobileTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setMobileTab(t.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex-1 min-h-[44px] font-label text-label-md border-t-2 transition-colors ${
                active
                  ? 'border-light-primary text-light-on-surface bg-light-surface-container-low'
                  : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </nav>
      )}

      {/* Sessions History Drawer (smooth slide in/out) */}
      <div
        onClick={() => setHistoryOpen(false)}
        aria-hidden={!historyOpen}
        className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 ease-surface-enter ${
          historyOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />
      <aside
        aria-label="Conversation history"
        aria-hidden={!historyOpen}
        className={`fixed top-0 right-0 bottom-0 w-80 max-w-full bg-light-surface border-l border-light-outline-variant z-50 flex flex-col p-5 gap-gutter-md transition-transform duration-300 ease-surface-enter ${
          historyOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Conversations
              </h2>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                aria-label="Close history"
                className="p-1.5 rounded hover:bg-light-surface-container-low text-light-on-surface-variant"
              >
                <span className="material-symbols-outlined text-title-md">close</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onResetThread?.();
                setHistoryOpen(false);
              }}
              className="w-full inline-flex items-center justify-center gap-gutter-xs px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
            >
              <span className="material-symbols-outlined text-title-sm">add</span>
              <span>New thread</span>
            </button>

            <div className="flex-1 overflow-y-auto flex flex-col gap-gutter-md">
              {sessionGroups.length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant text-center py-6">
                  No saved threads yet.
                </p>
              ) : (
                sessionGroups.map(([groupName, items]) => (
                  <div key={groupName} className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                      {groupName}
                    </span>
                    {items.map((sess) => {
                      const active = sess.id === currentSessionId;
                      return (
                        <div
                          key={sess.id}
                          className={`flex items-center justify-between gap-2 rounded px-3 py-2 border transition-colors ${
                            active
                              ? 'bg-light-secondary-container border-light-outline-variant text-light-on-secondary-container'
                              : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onSelectSession?.(sess.id);
                              setHistoryOpen(false);
                            }}
                            className="flex-1 text-left font-body text-body-sm truncate"
                          >
                            {sess.title || 'Untitled thread'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSession?.(sess.id)}
                            aria-label="Delete thread"
                            className="p-1 rounded text-light-on-surface-variant hover:text-light-error"
                          >
                            <span className="material-symbols-outlined text-title-sm">
                              delete
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {sessionGroups.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onClearHistory?.();
                  setHistoryOpen(false);
                }}
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-error font-label text-label-sm hover:bg-light-error-container transition-colors"
              >
                Clear all history
              </button>
            )}
          </aside>
    </div>
  );
}
