import React, { useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { Check, Copy, Pencil, RefreshCw, ThumbsUp, ThumbsDown } from 'lucide-react';
import MarkdownRenderer from '../UI/MarkdownRenderer';
import gwenAvatarStaticUrl from '../../assets/gwen-avatar-static.svg';

const MessageBubble = ({
  role,
  content,
  sources = [],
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
        'group flex w-full animate-message-in flex-col',
        isUser ? 'items-end' : 'items-start'
      )}
    >
      <div
        className={twMerge(
          'flex gap-2.5 max-w-[92%] md:max-w-[72%]',
          isUser ? 'flex-row-reverse' : 'flex-row'
        )}
      >
        {!isUser && (
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              overflow: 'hidden',
              flexShrink: 0,
              marginTop: 2,
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <img
              src={gwenAvatarStaticUrl}
              width="30"
              height="30"
              alt="Gwen"
              style={{ display: 'block' }}
            />
          </div>
        )}

        <div
          className={twMerge(
            'px-[18px] py-[14px] text-[15px] shadow-pro-soft transition-all duration-300',
            isUser
              ? 'user-message-gradient text-white rounded-[24px] rounded-br-[4px]'
              : 'glass-panel text-pro-text-primary rounded-[24px] rounded-tl-[4px]'
          )}
        >
          {isUser ? (
            isEditing ? (
              <div className="flex flex-col gap-2 min-w-[220px]">
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={2}
                  className="w-full rounded-md bg-white/80 text-pro-text-primary p-2 text-sm outline-none border border-pro-border resize-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(content);
                      setIsEditing(false);
                    }}
                    className="px-2.5 py-1 text-xs rounded bg-white/40 text-pro-text-primary"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveEdit}
                    className="px-2.5 py-1 text-xs rounded bg-pro-accent text-white"
                  >
                    Save & Send
                  </button>
                </div>
              </div>
            ) : (
              <p className="whitespace-pre-wrap font-sans leading-relaxed text-pro-text-primary">
                {content}
              </p>
            )
          ) : (
            <MarkdownRenderer content={content || (isStreaming ? '...' : '')} />
          )}
        </div>
      </div>

      {/* Source Citations */}
      {!isUser && Array.isArray(sources) && sources.length > 0 && (
        <div className="flex flex-wrap gap-1.5 ml-[38px] mt-1.5 max-w-[90%] md:max-w-[70%]">
          {sources.map((src, i) => (
            <span
              key={`${src.source}-${src.section}-${i}`}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-pro-surface border border-pro-border text-pro-text-muted"
              title={src.section ? `${src.source} — ${src.section}` : src.source}
            >
              <span className="font-medium text-pro-text-secondary">
                {src.source.replace(/\.(md|json)$/i, '')}
              </span>
              {src.section && (
                <span className="opacity-75 truncate max-w-[140px]">
                  · {src.section}
                </span>
              )}
            </span>
          ))}
        </div>
      )}

      {/* Action Bar + Timestamp */}
      {!isStreaming && (
        <div
          className={twMerge(
            'flex items-center gap-2 mt-1.5 text-[11px] text-pro-text-muted',
            !isUser ? 'ml-[38px]' : 'mr-1'
          )}
        >
          {timestamp && (
            <span>
              {new Date(timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}

          <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={handleCopy}
              title="Copy"
              className="p-1 rounded hover:bg-pro-surface transition-colors"
            >
              {copied ? <Check size={13} className="text-pro-accent" /> : <Copy size={13} />}
            </button>

            {isUser && isLastUser && onEdit && !isEditing && (
              <button
                type="button"
                onClick={() => {
                  setDraft(content);
                  setIsEditing(true);
                }}
                title="Edit message"
                className="p-1 rounded hover:bg-pro-surface transition-colors"
              >
                <Pencil size={13} />
              </button>
            )}

            {!isUser && isLastAssistant && onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                title="Regenerate response"
                className="p-1 rounded hover:bg-pro-surface transition-colors"
              >
                <RefreshCw size={13} />
              </button>
            )}

            {!isUser && onFeedback && (
              <>
                <button
                  type="button"
                  onClick={() => onFeedback('up')}
                  title="Helpful"
                  className={twMerge(
                    'p-1 rounded hover:bg-pro-surface transition-colors',
                    feedback === 'up' && 'text-pro-accent'
                  )}
                >
                  <ThumbsUp size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => onFeedback('down')}
                  title="Needs improvement"
                  className={twMerge(
                    'p-1 rounded hover:bg-pro-surface transition-colors',
                    feedback === 'down' && 'text-red-500'
                  )}
                >
                  <ThumbsDown size={13} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageBubble;
