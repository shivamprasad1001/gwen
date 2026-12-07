import React, { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import WelcomeScreen from './WelcomeScreen';
import TypingIndicator from './TypingIndicator';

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

  // Auto-scroll only when the user is already near the bottom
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

  const showTyping =
    isLoading &&
    (messages.length === 0 ||
      (!messages[messages.length - 1]?.isStreaming &&
        !messages[messages.length - 1]?.steps?.length));

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto px-4 md:px-6 pt-6 pb-32 scroll-smooth"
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

            {showTyping && <TypingIndicator isWakingUp={isWakingUp} activeTool={activeTool} />}

            {error && onRetry && !isLoading && (
              <div className="flex items-center gap-2 self-start ml-[38px] text-xs text-red-600">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={onRetry}
                  className="px-2.5 py-1 rounded-full border border-pro-border bg-pro-surface text-pro-text-primary hover:bg-pro-accent-soft transition-colors"
                >
                  Retry
                </button>
              </div>
            )}

            <div ref={scrollRef} className="h-4 w-full flex-shrink-0" />
          </>
        )}
      </div>
    </div>
  );
};

export default ChatWindow;
