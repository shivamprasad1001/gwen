import React from 'react';
import { twMerge } from 'tailwind-merge';
import MarkdownRenderer from '../UI/MarkdownRenderer';
import gwenAvatarStaticUrl from '../../assets/gwen-avatar-static.svg';

const MessageBubble = ({ role, content, sources = [], timestamp }) => {
  const isUser = role === 'user';

  return (
    <div className={twMerge(
      "flex w-full animate-message-in flex-col",
      isUser ? "items-end" : "items-start"
    )}>
      <div className={twMerge(
        "flex gap-2.5 max-w-[92%] md:max-w-[72%]",
        isUser ? "flex-row-reverse" : "flex-row"
      )}>
        {/* Avatar for Bot using Static SVG for performance */}
        {!isUser && (
          <div style={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            overflow: 'hidden',
            flexShrink: 0,
            marginTop: 2,
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <img
              src={gwenAvatarStaticUrl}
              width="30"
              height="30"
              alt="Gwen"
              style={{ display: 'block' }}
            />
          </div>
        )}

        {/* Bubble */}
        <div className={twMerge(
          "px-[18px] py-[14px] text-[15px] shadow-pro-soft transition-all duration-300",
          isUser
            ? "user-message-gradient text-white rounded-[24px] rounded-br-[4px]"
            : "glass-panel text-pro-text-primary rounded-[24px] rounded-tl-[4px]"
        )}>
          {isUser ? (
            <p className="whitespace-pre-wrap font-sans leading-relaxed text-pro-text-primary">
              {content}
            </p>
          ) : (
            <MarkdownRenderer content={content} />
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

      {/* Timestamp */}
      {timestamp && (
        <span className={twMerge(
          "text-[11px] text-pro-text-muted mt-1.5",
          !isUser ? "ml-[38px]" : "mr-1"
        )}>
          {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      )}
    </div>
  );
};

export default MessageBubble;
