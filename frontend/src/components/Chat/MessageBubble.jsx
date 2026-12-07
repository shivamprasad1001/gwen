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
    setTimeout(() => setCopied(false), 1500);
  };

  const handleSaveEdit = () => {
    if (draft.trim() && draft.trim() !== content) {
      onEdit?.(draft.trim());
    }
    setIsEditing(false);
  };

  if (isUser) {
    return (
      <div className="group flex w-full flex-col items-end gap-1.5 animate-message-in">
        <div className="w-full max-w-[72ch] sm:w-auto sm:min-w-[200px] rounded-lg border border-pro-border bg-pro-surface px-4 py-3 text-base text-pro-text-primary">
          {isEditing ? (
            <div className="flex flex-col gap-2">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={2}
                aria-label="Edit message"
                className="w-full rounded-md bg-pro-base text-pro-text-primary p-2 text-base border border-pro-border resize-none focus:border-pro-accent"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraft(content);
                    setIsEditing(false);
                  }}
                  className="px-3 py-1 text-xs rounded-md border border-pro-border bg-pro-elevated text-pro-text-secondary hover:text-pro-text-primary active:bg-pro-base transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  disabled={!draft.trim()}
                  className="px-3 py-1 text-xs rounded-md bg-pro-accent text-white font-medium hover:bg-blue-600 active:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Save &amp; Send
                </button>
              </div>
            </div>
          ) : (
            <p className="whitespace-pre-wrap font-sans text-base text-pro-text-primary">
              {content}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1 text-xs text-pro-text-muted">
          {timestamp && (
            <span className="font-mono text-xs tabular-nums mr-1">
              {new Date(timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
          <button
            type="button"
            onClick={handleCopy}
            title="Copy"
            aria-label="Copy message"
            className="p-1.5 rounded-md text-pro-text-secondary hover:text-pro-text-primary hover:bg-pro-elevated active:bg-pro-surface transition-colors"
          >
            {copied ? (
              <Check size={16} strokeWidth={1.75} className="text-pro-ok" />
            ) : (
              <Copy size={16} strokeWidth={1.75} />
            )}
          </button>
          {isLastUser && onEdit && !isEditing && (
            <button
              type="button"
              onClick={() => {
                setDraft(content);
                setIsEditing(true);
              }}
              title="Edit message"
              aria-label="Edit message"
              className="p-1.5 rounded-md text-pro-text-secondary hover:text-pro-text-primary hover:bg-pro-elevated active:bg-pro-surface transition-colors"
            >
              <Pencil size={16} strokeWidth={1.75} />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="group flex w-full flex-col items-start gap-2 max-w-[72ch] animate-message-in">
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs font-medium text-pro-text-muted uppercase tracking-wider">
          Gwen
        </span>
        {timestamp && !isStreaming && (
          <span className="font-mono text-xs tabular-nums text-pro-text-muted">
            {new Date(timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        )}
      </div>

      <div className="w-full">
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
              <div className="h-3.5 w-3/4 rounded-md bg-pro-elevated animate-pulse" />
              <div className="h-3.5 w-1/2 rounded-md bg-pro-elevated animate-pulse" />
            </div>
          )
        )}
      </div>

      <InfoCite sources={sources} retrievedChunks={retrievedChunks} />

      {!isStreaming && (
        <div className="flex items-center gap-1 pt-0.5">
          <button
            type="button"
            onClick={handleCopy}
            title="Copy"
            aria-label="Copy response"
            className="p-1.5 rounded-md text-pro-text-secondary hover:text-pro-text-primary hover:bg-pro-elevated active:bg-pro-surface transition-colors"
          >
            {copied ? (
              <Check size={16} strokeWidth={1.75} className="text-pro-ok" />
            ) : (
              <Copy size={16} strokeWidth={1.75} />
            )}
          </button>

          {isLastAssistant && onRegenerate && (
            <button
              type="button"
              onClick={onRegenerate}
              title="Regenerate response"
              aria-label="Regenerate response"
              className="p-1.5 rounded-md text-pro-text-secondary hover:text-pro-text-primary hover:bg-pro-elevated active:bg-pro-surface transition-colors"
            >
              <RefreshCw size={16} strokeWidth={1.75} />
            </button>
          )}

          {onFeedback && (
            <>
              <button
                type="button"
                onClick={() => onFeedback('up')}
                title="Helpful"
                aria-label="Mark helpful"
                aria-pressed={feedback === 'up'}
                className={twMerge(
                  'p-1.5 rounded-md hover:bg-pro-elevated active:bg-pro-surface transition-colors',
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
                aria-pressed={feedback === 'down'}
                className={twMerge(
                  'p-1.5 rounded-md hover:bg-pro-elevated active:bg-pro-surface transition-colors',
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
