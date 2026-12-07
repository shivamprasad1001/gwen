import React, { useState, useRef, useEffect } from 'react';
import { ArrowUp, Square } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import FollowUpSuggestions from './FollowUpSuggestions';

const InputBar = ({
  onSend,
  onStop,
  isLoading,
  suggestions,
  suggestionsVisible,
  setSuggestionsVisible,
}) => {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);

  const handleAdjustHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    }
  };

  useEffect(() => {
    handleAdjustHeight();
  }, [text]);

  const handleSend = (overrideText) => {
    const finalMsg = typeof overrideText === 'string' ? overrideText : text;
    if (finalMsg.trim() && !isLoading) {
      onSend(finalMsg.trim());
      setText('');
      if (suggestionsVisible) setSuggestionsVisible(false);
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleTextChange = (e) => {
    const val = e.target.value;
    setText(val);
    if (val.trim() && suggestionsVisible) {
      setSuggestionsVisible(false);
    }
  };

  return (
    <div className="w-full px-3 md:px-5 pb-[max(1rem,env(safe-area-inset-bottom))] md:pb-6 pt-2 bg-transparent absolute bottom-0 z-10">
      <div className="max-w-3xl mx-auto flex flex-col items-center gap-2">
        <FollowUpSuggestions
          suggestions={suggestions}
          visible={suggestionsVisible}
          onSelect={(suggestionText) => handleSend(suggestionText)}
        />

        <div
          className={twMerge(
            'w-full flex items-end gap-2 glass border border-pro-border rounded-xl p-2.5 px-4 transition-all duration-300 shadow-pro-md',
            'focus-within:border-pro-accent focus-within:shadow-[0_0_0_3px_rgba(10,132,255,0.2)]'
          )}
        >
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder="Ask Gwen anything..."
            rows={1}
            className="flex-1 bg-transparent border-none outline-none resize-none py-1.5 font-sans text-[15px] text-pro-text-primary leading-relaxed placeholder:text-pro-text-muted"
          />

          {isLoading ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop generating"
              title="Stop generating"
              className="w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 flex-shrink-0 bg-pro-text-primary text-white hover:scale-105 active:scale-95 shadow-pro-soft"
            >
              <Square size={14} fill="currentColor" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleSend()}
              disabled={!text.trim()}
              aria-label="Send message"
              className={twMerge(
                'w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 flex-shrink-0',
                text.trim()
                  ? 'user-message-gradient text-white hover:scale-105 active:scale-95 shadow-pro-soft'
                  : 'bg-pro-border text-pro-text-muted cursor-not-allowed opacity-40'
              )}
            >
              <ArrowUp size={18} />
            </button>
          )}
        </div>

        <p className="text-[10px] md:text-[11px] text-pro-text-muted text-center tracking-tight opacity-70">
          Gwen may make mistakes. Verify important info.
        </p>
      </div>
    </div>
  );
};

export default InputBar;
