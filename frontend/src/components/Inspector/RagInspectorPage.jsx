import React, { useState, useMemo } from 'react';
import WorkspaceHeader from '../Shell/WorkspaceHeader';

export default function RagInspectorPage({
  onNavigate,
  messages = [],
  liveProfile = null,
  statusText = 'Connecting...',
}) {
  const [selectedTurnIdx, setSelectedTurnIdx] = useState(0);
  const [showJson, setShowJson] = useState(false);

  // Build real traces from completed assistant turns in the current session
  const traces = useMemo(() => {
    const list = [];
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      const m = messages[i];
      if (m.role === 'assistant' && !m.isStreaming) {
        const prevUser = i > 0 && messages[i - 1]?.role === 'user' ? messages[i - 1].content : '';
        const sources = m.sources || [];
        const chunks = m.retrieved_chunks || [];
        const retrieveStep = (m.steps || []).find((s) => s.stage === 'retrieve');
        const latencyMs =
          typeof retrieveStep?.ms === 'number' ? `${retrieveStep.ms} ms` : 'Live';

        const merged = (chunks.length ? chunks : sources).map((item, idx) => {
          const srcMeta = sources[idx] || {};
          const scoreVal =
            typeof item.score === 'number'
              ? item.score
              : typeof srcMeta.score === 'number'
              ? srcMeta.score
              : null;
          return {
            title: `${idx + 1}. ${item.source || srcMeta.source || 'Knowledge Chunk'}${
              item.section || srcMeta.section ? ` (${item.section || srcMeta.section})` : ''
            }`,
            score: scoreVal,
            excerpt: item.excerpt || item.text || '',
          };
        });

        const maxScore = merged.reduce(
          (acc, c) => (typeof c.score === 'number' ? Math.max(acc, c.score) : acc),
          0
        );
        const passed = sources.length > 0;

        list.push({
          id: m.id || `turn-${i}`,
          label: `Query ${list.length + 1}: ${
            prevUser ? prevUser.slice(0, 28) + (prevUser.length > 28 ? '…' : '') : 'Response'
          }`,
          query: prevUser || 'Workspace query',
          latency: latencyMs,
          verdict: passed ? `Grounded (${sources.length} cited)` : 'No sources cited',
          verdictClass: passed ? 'text-success' : 'text-light-on-surface-variant',
          score: maxScore > 0 ? `${maxScore.toFixed(2)} max match` : '—',
          audit: passed
            ? `Retrieved ${sources.length} verified source(s) from the backend (${
                m.provider || 'primary'
              }).`
            : 'No cited sources were attached to this response.',
          citations: passed
            ? sources.map(
                (s, idx) =>
                  `[${idx + 1}] → ${s.source || 'source'}${s.section ? ` · ${s.section}` : ''}${
                    typeof s.score === 'number' ? ` (${s.score.toFixed(2)})` : ''
                  }`
              )
            : ['No cited sources'],
          candidates: merged,
          json: JSON.stringify(
            {
              message_id: m.id || null,
              provider: m.provider || null,
              retrieval_ms: retrieveStep?.ms ?? null,
              cited_sources: sources.length,
              retrieved_chunks: chunks.length,
              sources,
            },
            null,
            2
          ),
        });
      }
    }
    return list;
  }, [messages]);

  const activeData = traces[selectedTurnIdx] || traces[0] || null;

  const toggleJsonButton = (
    <button
      type="button"
      onClick={() => setShowJson((prev) => !prev)}
      disabled={!activeData}
      className="inline-flex items-center justify-center gap-gutter-xs px-3.5 py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-[0.98] transition-colors transition-transform duration-state-change ease-state-change disabled:opacity-50"
    >
      <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
        code
      </span>
      <span className="font-label text-label-md">Toggle JSON trace</span>
    </button>
  );

  return (
    <div className="h-[100dvh] overflow-hidden flex flex-col bg-light-surface text-light-on-surface font-body">
      <WorkspaceHeader
        activeView="inspector"
        onNavigate={onNavigate}
        statusText={statusText}
        statusOk={Boolean(liveProfile)}
        actionButton={toggleJsonButton}
      />

      <main className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-gutter-md">
        {/* Header + Trace Selector */}
        <section className="shrink-0 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <div>
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                RAG Pipeline &amp; Grounding Inspector
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Inspect real retrieval scores, latency, and citation mappings from your active
                conversation.
              </p>
            </div>

            {traces.length > 0 && (
              <div
                className="flex flex-nowrap overflow-x-auto scrollbar-none sm:flex-wrap items-center gap-2 sm:gap-gutter-xs pb-1 sm:pb-0"
                role="group"
                aria-label="Select retrieval trace"
              >
                {traces.map((tr, idx) => {
                  const active = idx === selectedTurnIdx;
                  return (
                    <button
                      key={tr.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedTurnIdx(idx)}
                      className={
                        active
                          ? 'shrink-0 whitespace-nowrap inline-flex items-center gap-gutter-xs px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant transition-colors duration-state-change ease-state-change'
                          : 'shrink-0 whitespace-nowrap inline-flex items-center gap-gutter-xs px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change'
                      }
                    >
                      <span className="font-label text-label-sm sm:text-label-md">{tr.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {!activeData ? (
          <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-10 flex flex-col items-center text-center gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              No live retrieval traces yet
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              Send a message in the Chat &amp; Citations workspace to inspect real server-returned
              retrieval scores, latency, and raw JSON traces.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/chat')}
              className="inline-flex items-center gap-gutter-xs px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
            >
              <span>Go to Chat &amp; Citations</span>
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        ) : (
          <>
            {/* Pipeline Telemetry Bar */}
            <div className="shrink-0 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-gutter-md items-stretch">
              <div className="h-full rounded-md bg-light-surface-container-low border border-light-outline-variant p-3 sm:p-4 flex flex-col gap-0.5 sm:gap-gutter-xs">
                <span className="font-label text-label-sm sm:text-label-md text-light-on-surface-variant">
                  Retrieval mode
                </span>
                <span className="font-title text-title-sm sm:text-title-md text-light-on-surface">
                  Hybrid BM25 + Dense
                </span>
                <span className="font-mono text-[10px] sm:text-mono-sm text-light-on-surface-variant truncate">
                  {liveProfile?.active_models?.embed || 'Server configured'}
                </span>
              </div>
              <div className="h-full rounded-md bg-light-surface-container-low border border-light-outline-variant p-3 sm:p-4 flex flex-col gap-0.5 sm:gap-gutter-xs">
                <span className="font-label text-label-sm sm:text-label-md text-light-on-surface-variant">
                  Retrieval latency
                </span>
                <span className="font-title text-title-sm sm:text-title-md text-light-on-surface tabular-nums">
                  {activeData.latency}
                </span>
                <span className="font-mono text-[10px] sm:text-mono-sm text-light-on-surface-variant">
                  Rewrite + Retrieve
                </span>
              </div>
              <div className="h-full rounded-md bg-light-surface-container-low border border-light-outline-variant p-3 sm:p-4 flex flex-col gap-0.5 sm:gap-gutter-xs">
                <span className="font-label text-label-sm sm:text-label-md text-light-on-surface-variant">
                  Retrieved chunks
                </span>
                <span className="font-title text-title-sm sm:text-title-md text-light-on-surface tabular-nums">
                  {activeData.candidates.length}
                </span>
                <span className="font-mono text-[10px] sm:text-mono-sm text-light-on-surface-variant">
                  Returned in SSE meta
                </span>
              </div>
              <div className="h-full rounded-md bg-light-surface-container-low border border-light-outline-variant p-3 sm:p-4 flex flex-col gap-0.5 sm:gap-gutter-xs">
                <span className="font-label text-label-sm sm:text-label-md text-light-on-surface-variant">
                  Verdict
                </span>
                <span className={`font-title text-title-sm sm:text-title-md ${activeData.verdictClass}`}>
                  {activeData.verdict}
                </span>
                <span className="font-mono text-[10px] sm:text-mono-sm text-light-on-surface-variant tabular-nums">
                  {activeData.score}
                </span>
              </div>
            </div>

            {/* 7/5 Split: Candidate Scoring vs Grounding Audit (stacks naturally on mobile, independent scroll on desktop) */}
            <div className="lg:flex-1 lg:min-h-0 lg:overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-lg items-stretch pb-4 lg:pb-0">
              {/* Left (7 cols): Candidate Chunks & Score Breakdown */}
              <section
                aria-label="Candidate chunk scoring"
                className="lg:col-span-7 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:pr-1 flex flex-col gap-gutter-md"
              >
                <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-3">
                    <div>
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Inspected query
                      </span>
                      <p className="font-title text-title-md text-light-on-surface">
                        “{activeData.query}”
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-gutter-md">
                    {activeData.candidates.length === 0 ? (
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        No retrieved chunks were returned for this turn.
                      </p>
                    ) : (
                      activeData.candidates.map((c, idx) => (
                        <div
                          key={idx}
                          className="rounded border bg-light-surface-container-low border-light-outline-variant p-4 flex flex-col gap-gutter-sm animate-surface-enter"
                        >
                          <div className="flex items-center justify-between gap-gutter-sm">
                            <span className="font-title text-title-sm text-light-on-surface">
                              {c.title}
                            </span>
                            <span className="font-mono text-mono-sm text-success tabular-nums">
                              {typeof c.score === 'number'
                                ? `Score · ${c.score.toFixed(3)}`
                                : 'Cited'}
                            </span>
                          </div>
                          {c.excerpt && (
                            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                              {c.excerpt}
                            </p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </section>

              {/* Right (5 cols): Grounding Audit & Raw Trace */}
              <aside
                aria-label="Grounding audit and trace"
                className="lg:col-span-5 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:pr-1 flex flex-col gap-gutter-md"
              >
                <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-5 flex flex-col gap-gutter-md">
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    Grounding &amp; Citation Audit
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {activeData.audit}
                  </p>
                  <div className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-tertiary">
                      Citation Mapping
                    </span>
                    <ul className="flex flex-col gap-gutter-xs font-mono text-mono-sm text-light-on-surface">
                      {activeData.citations.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  {showJson && (
                    <pre className="rounded bg-light-surface-container-highest border border-light-outline-variant p-4 font-mono text-mono-sm text-light-on-surface overflow-x-auto">
                      {activeData.json}
                    </pre>
                  )}
                </div>
              </aside>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
