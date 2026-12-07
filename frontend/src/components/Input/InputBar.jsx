import React, { useState, useRef, useEffect } from 'react';
import { ArrowUp, Square, Terminal } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import FollowUpSuggestions from './FollowUpSuggestions';

const SLASH_COMMANDS = [
  { cmd: '/github', desc: 'List Shivam’s live public GitHub repos', prompt: "List Shivam's latest public GitHub repositories with stars and languages." },
  { cmd: '/projects', desc: 'Explore AI & full-stack projects', prompt: "What are Shivam's key AI engineering projects?" },
  { cmd: '/research', desc: 'RL, MARL & OrchestratorFlow paper', prompt: "Tell me about Shivam's research in RL, MARL, and OrchestratorFlow." },
  { cmd: '/trivilabs', desc: 'TriviLabs agency overview & pricing', prompt: 'What is TriviLabs and what services does it offer?' },
  { cmd: '/resume', desc: 'Get resume & portfolio links', prompt: 'Share Shivam’s resume link, portfolio, and GitHub.' },
  { cmd: '/contact', desc: 'Availability & how to reach Shivam', prompt: 'How can I contact Shivam for an AI/ML role or project?' },
];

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

  const showSlashMenu = text.startsWith('/') && !text.includes(' ');
  const filteredCommands = showSlashMenu
    ? SLASH_COMMANDS.filter((c) => c.cmd.startsWith(text.toLowerCase()))
    : [];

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
      if (filteredCommands.length === 1 && text.startsWith('/')) {
        handleSend(filteredCommands[0].prompt);
        return;
      }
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
    <div className="w-full px-3 md:px-5 pb-[max(1rem,env(safe-area-inset-bottom))] md:pb-6 pt-2 bg-gradient-to-t from-pro-base via-pro-base/95 to-transparent absolute bottom-0 z-10">
      <div className="max-w-3xl mx-auto flex flex-col items-center gap-2 relative">
        {/* Slash Command Quick Menu */}
        {filteredCommands.length > 0 && (
          <div className="w-full rounded-md border border-pro-border bg-white/95 backdrop-blur-md shadow-pro-md p-1.5 animate-step-in">
            {filteredCommands.map((item) => (
              <button
                key={item.cmd}
                type="button"
                onClick={() => handleSend(item.prompt)}
                className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-sm text-left hover:bg-pro-surface transition-colors"
              >
                <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-pro-accent">
                  <Terminal size={12} />
                  {item.cmd}
                </span>
                <span className="text-xs text-pro-text-secondary truncate">
                  {item.desc}
                </span>
              </button>
            ))}
          </div>
        )}

        <FollowUpSuggestions
          suggestions={suggestions}
          visible={suggestionsVisible && filteredCommands.length === 0}
          onSelect={(suggestionText) => handleSend(suggestionText)}
        />

        <div
          className={twMerge(
            'w-full flex items-end gap-2 bg-white/90 backdrop-blur-md border border-pro-border rounded-xl p-2.5 px-4 transition-all duration-300 shadow-pro-md',
            'focus-within:border-pro-accent focus-within:shadow-[0_0_0_3px_rgba(193,125,74,0.18)]'
          )}
        >
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder="Ask Gwen anything, or type / for quick agent commands..."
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
                  ? 'bg-pro-accent text-white hover:scale-105 active:scale-95 shadow-pro-soft'
                  : 'bg-pro-surface text-pro-text-muted cursor-not-allowed opacity-60'
              )}
            >
              <ArrowUp size={18} />
            </button>
          )}
        </div>

        <p className="text-[10px] md:text-[11px] text-pro-text-muted text-center tracking-tight">
          Grounded in Shivam&apos;s knowledge base &amp; live GitHub/Portfolio tools · InfoCite enabled
        </p>
      </div>
    </div>
  );
};

export default InputBar;
