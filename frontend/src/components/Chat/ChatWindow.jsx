import React, { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import WelcomeScreen from './WelcomeScreen';

const ChatWindow = ({
  messages,
  isLoading,
  isWakingUp = false,
  activeTool = '',
  error = null,
  onSendMessage,
  onRegenerate,
  onRetry,
  onEditLastUser,
  onFeedback,
}) => {
  const containerRef = useRef(null);
  const scrollRef = useRef(null);
  const isNearBottomRef = useRef(true);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    isNearBottomRef.current = distanceFromBottom < 120;
  };

  useEffect(() => {
    if (isNearBottomRef.current && scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  let lastUserIdx = -1;
  let lastAssistantIdx = -1;
  messages.forEach((m, idx) => {
    if (m.role === 'user') lastUserIdx = idx;
    if (m.role === 'assistant') lastAssistantIdx = idx;
  });

  const showSkeleton =
    isLoading &&
    (messages.length === 0 ||
      (!messages[messages.length - 1]?.isStreaming &&
        !messages[messages.length - 1]?.steps?.length));

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto px-4 md:px-6 py-4"
    >
      <div className="max-w-3xl mx-auto flex flex-col gap-4 min-h-full">
        {messages.length === 0 ? (
          <WelcomeScreen onSendMessage={onSendMessage} />
        ) : (
          <>
            {messages.map((msg, idx) => {
              if (
                msg.isStreaming &&
                !msg.content &&
                (!msg.steps || msg.steps.length === 0)
              ) {
                return null;
              }
              return (
                <MessageBubble
                  key={msg.id || idx}
                  role={msg.role}
                  content={msg.content}
                  sources={msg.sources}
                  retrievedChunks={msg.retrieved_chunks}
                  steps={msg.steps}
                  provider={msg.provider}
                  timestamp={msg.timestamp}
                  isStreaming={Boolean(msg.isStreaming)}
                  isLastAssistant={idx === lastAssistantIdx}
                  isLastUser={idx === lastUserIdx}
                  feedback={msg.feedback}
                  onRegenerate={onRegenerate}
                  onEdit={onEditLastUser}
                  onFeedback={
                    onFeedback ? (rating) => onFeedback(idx, rating) : undefined
                  }
                />
              );
            })}

            {showSkeleton && (
              <div
                className="w-full max-w-2xl rounded-lg border border-pro-border bg-pro-surface px-4 py-3 space-y-2"
                aria-label="Loading response"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-pro-text-muted">
                    Gwen
                  </span>
                  {(isWakingUp || activeTool) && (
                    <span className="font-mono text-[11px] text-pro-text-secondary">
                      {isWakingUp ? 'Waking server...' : activeTool}
                    </span>
                  )}
                </div>
                <div className="h-3 w-3/4 rounded-sm bg-pro-elevated animate-pulse" />
                <div className="h-3 w-1/2 rounded-sm bg-pro-elevated animate-pulse" />
              </div>
            )}

            {error && onRetry && !isLoading && (
              <div className="flex items-center gap-3 self-start text-xs text-pro-error border border-pro-error/30 bg-pro-surface px-3 py-2 rounded-md">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={onRetry}
                  className="px-2 py-1 rounded-sm border border-pro-border bg-pro-elevated text-pro-text-primary hover:bg-zinc-700 transition-colors"
                >
                  Retry
                </button>
              </div>
            )}

            <div ref={scrollRef} className="h-2 w-full flex-shrink-0" />
          </>
        )}
      </div>
    </div>
  );
};

export default ChatWindow;
