import React, { useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { Check, Copy, Pencil, RefreshCw, ThumbsUp, ThumbsDown } from 'lucide-react';
import MarkdownRenderer from '../UI/MarkdownRenderer';
import ChainOfThought from './ChainOfThought';
import InfoCite from './InfoCite';

const MessageBubble = ({
  role,
  content,
  sources = [],
  retrievedChunks = [],
  steps = [],
  provider = '',
  timestamp,
  isStreaming = false,
  isLastAssistant = false,
  isLastUser = false,
  feedback,
  onRegenerate,
  onEdit,
  onFeedback,
}) => {
  const isUser = role === 'user';
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(content);

  const handleCopy = () => {
    navigator.clipboard?.writeText(content || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSaveEdit = () => {
    if (draft.trim() && draft.trim() !== content) {
      onEdit?.(draft.trim());
    }
    setIsEditing(false);
  };

  return (
    <div
      className={twMerge(
        'group flex w-full animate-message-in flex-col gap-2',
        isUser ? 'items-end' : 'items-start'
      )}
    >
      <div
        className={twMerge(
          'w-full max-w-2xl rounded-lg border px-4 py-3 text-sm leading-relaxed',
          isUser
            ? 'bg-pro-elevated border-pro-border text-pro-text-primary'
            : 'bg-pro-surface border-pro-border text-pro-text-primary'
        )}
      >
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="font-mono text-[11px] uppercase tracking-wider text-pro-text-muted">
            {isUser ? 'You' : 'Gwen'}
          </span>
          {timestamp && !isStreaming && (
            <span className="font-mono text-[11px] tabular-nums text-pro-text-muted">
              {new Date(timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
        </div>

        {isUser ? (
          isEditing ? (
            <div className="flex flex-col gap-2 mt-1">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={2}
                className="w-full rounded-md bg-pro-base text-pro-text-primary p-2 text-sm border border-pro-border resize-none focus:outline-none focus:border-pro-accent"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraft(content);
                    setIsEditing(false);
                  }}
                  className="px-3 py-1 text-xs rounded-md border border-pro-border bg-pro-surface text-pro-text-secondary hover:text-pro-text-primary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="px-3 py-1 text-xs rounded-md bg-pro-accent text-white font-medium hover:bg-blue-600"
                >
                  Save &amp; Send
                </button>
              </div>
            </div>
          ) : (
            <p className="whitespace-pre-wrap font-sans text-pro-text-primary">
              {content}
            </p>
          )
        ) : (
          <div>
            <ChainOfThought
              steps={steps}
              isStreaming={isStreaming}
              provider={provider}
            />
            {content ? (
              <MarkdownRenderer content={content} />
            ) : (
              isStreaming && (
                <div className="space-y-2 py-1" aria-label="Loading response">
                  <div className="h-3 w-3/4 rounded-sm bg-pro-elevated animate-pulse" />
                  <div className="h-3 w-1/2 rounded-sm bg-pro-elevated animate-pulse" />
                </div>
              )
            )}
          </div>
        )}
      </div>

      {!isUser && (
        <InfoCite sources={sources} retrievedChunks={retrievedChunks} />
      )}

      {!isStreaming && (
        <div className="flex items-center gap-1 text-xs text-pro-text-secondary">
          <button
            type="button"
            onClick={handleCopy}
            title="Copy"
            aria-label="Copy message"
            className="p-1.5 rounded-md hover:bg-pro-elevated text-pro-text-secondary hover:text-pro-text-primary transition-colors"
          >
            {copied ? (
              <Check size={16} strokeWidth={1.75} className="text-pro-accent-text" />
            ) : (
              <Copy size={16} strokeWidth={1.75} />
            )}
          </button>

          {isUser && isLastUser && onEdit && !isEditing && (
            <button
              type="button"
              onClick={() => {
                setDraft(content);
                setIsEditing(true);
              }}
              title="Edit message"
              aria-label="Edit message"
              className="p-1.5 rounded-md hover:bg-pro-elevated text-pro-text-secondary hover:text-pro-text-primary transition-colors"
            >
              <Pencil size={16} strokeWidth={1.75} />
            </button>
          )}

          {!isUser && isLastAssistant && onRegenerate && (
            <button
              type="button"
              onClick={onRegenerate}
              title="Regenerate response"
              aria-label="Regenerate response"
              className="p-1.5 rounded-md hover:bg-pro-elevated text-pro-text-secondary hover:text-pro-text-primary transition-colors"
            >
              <RefreshCw size={16} strokeWidth={1.75} />
            </button>
          )}

          {!isUser && onFeedback && (
            <>
              <button
                type="button"
                onClick={() => onFeedback('up')}
                title="Helpful"
                aria-label="Mark helpful"
                className={twMerge(
                  'p-1.5 rounded-md hover:bg-pro-elevated transition-colors',
                  feedback === 'up'
                    ? 'text-pro-accent-text'
                    : 'text-pro-text-secondary hover:text-pro-text-primary'
                )}
              >
                <ThumbsUp size={16} strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => onFeedback('down')}
                title="Not helpful"
                aria-label="Mark not helpful"
                className={twMerge(
                  'p-1.5 rounded-md hover:bg-pro-elevated transition-colors',
                  feedback === 'down'
                    ? 'text-pro-error'
                    : 'text-pro-text-secondary hover:text-pro-text-primary'
                )}
              >
                <ThumbsDown size={16} strokeWidth={1.75} />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default MessageBubble;
