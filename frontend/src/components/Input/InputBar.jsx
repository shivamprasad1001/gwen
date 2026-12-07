import React, { useState, useRef, useEffect } from 'react';
import { ArrowUp, Square, Terminal } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import FollowUpSuggestions from './FollowUpSuggestions';

const SLASH_COMMANDS = [
  { cmd: '/github', desc: 'List public GitHub repositories', prompt: "List Shivam's latest public GitHub repositories with stars and languages." },
  { cmd: '/projects', desc: 'Summarize core AI engineering projects', prompt: "What are Shivam's key AI engineering projects?" },
  { cmd: '/research', desc: 'RL, MARL, and OrchestratorFlow paper', prompt: "Tell me about Shivam's research in RL, MARL, and OrchestratorFlow." },
  { cmd: '/resume', desc: 'Resume PDF, portfolio, and GitHub links', prompt: 'Share Shivam’s resume link, portfolio, and GitHub.' },
  { cmd: '/contact', desc: 'Availability and contact details', prompt: 'How can I contact Shivam for an AI/ML role?' },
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
  const [slashIndex, setSlashIndex] = useState(0);
  const [slashDismissed, setSlashDismissed] = useState(false);
  const textareaRef = useRef(null);

  const handleAdjustHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 128)}px`;
    }
  };

  useEffect(() => {
    handleAdjustHeight();
  }, [text]);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const showSlashMenu = text.startsWith('/') && !text.includes(' ') && !slashDismissed;
  const filteredCommands = showSlashMenu
    ? SLASH_COMMANDS.filter((c) => c.cmd.startsWith(text.toLowerCase()))
    : [];

  useEffect(() => {
    setSlashIndex(0);
  }, [text]);

  const handleSend = (overrideText) => {
    const finalMsg = typeof overrideText === 'string' ? overrideText : text;
    if (finalMsg.trim() && !isLoading) {
      onSend(finalMsg.trim());
      setText('');
      setSlashDismissed(false);
      if (suggestionsVisible) setSuggestionsVisible(false);
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e) => {
    if (showSlashMenu) {
      if (e.key === 'Escape') {
        e.preventDefault();
        setSlashDismissed(true);
        return;
      }
      if (e.key === 'ArrowDown' && filteredCommands.length > 0) {
        e.preventDefault();
        setSlashIndex((prev) => (prev + 1) % filteredCommands.length);
        return;
      }
      if (e.key === 'ArrowUp' && filteredCommands.length > 0) {
        e.preventDefault();
        setSlashIndex((prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length);
        return;
      }
      if (e.key === 'Enter' && !e.shiftKey && filteredCommands.length > 0) {
        e.preventDefault();
        const selected = filteredCommands[slashIndex] || filteredCommands[0];
        handleSend(selected.prompt);
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleTextChange = (e) => {
    const val = e.target.value;
    setText(val);
    setSlashDismissed(false);
    if (val.trim() && suggestionsVisible) {
      setSuggestionsVisible(false);
    }
  };

  return (
    <div className="w-full px-4 md:px-6 py-3 bg-pro-base border-t border-pro-border">
      <div className="max-w-[72ch] mx-auto flex flex-col gap-2 relative">
        {showSlashMenu && (
          <div
            role="listbox"
            aria-label="Slash commands"
            className="absolute bottom-full left-0 right-0 mb-2 rounded-lg border border-pro-border bg-pro-surface p-1 animate-step-in z-20"
          >
            {filteredCommands.length > 0 ? (
              filteredCommands.map((item, idx) => (
                <button
                  key={item.cmd}
                  type="button"
                  role="option"
                  aria-selected={idx === slashIndex}
                  onMouseEnter={() => setSlashIndex(idx)}
                  onClick={() => handleSend(item.prompt)}
                  className={twMerge(
                    'w-full flex items-center justify-between gap-3 px-3 py-2 rounded-md text-left transition-colors',
                    idx === slashIndex
                      ? 'bg-pro-elevated text-pro-text-primary'
                      : 'text-pro-text-secondary hover:bg-pro-elevated'
                  )}
                >
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-medium text-pro-accent-text">
                    <Terminal size={16} strokeWidth={1.75} className="text-pro-text-secondary" />
                    {item.cmd}
                  </span>
                  <span className="text-sm text-pro-text-secondary truncate">
                    {item.desc}
                  </span>
                </button>
              ))
            ) : (
              <div className="px-3 py-2 text-sm text-pro-text-muted">
                No matching commands for &ldquo;{text}&rdquo;
              </div>
            )}
          </div>
        )}

        <FollowUpSuggestions
          suggestions={suggestions}
          visible={suggestionsVisible && !showSlashMenu}
          onSelect={(suggestionText) => handleSend(suggestionText)}
        />

        <div className="w-full flex items-end gap-2 bg-pro-surface border border-pro-border rounded-lg p-2 pl-3 focus-within:border-pro-accent transition-colors">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder="Ask about Shivam's projects, GitHub repos, or research... (/ for commands)"
            rows={1}
            aria-label="Message Gwen"
            className="flex-1 bg-transparent border-none resize-none py-1.5 font-sans text-base text-pro-text-primary placeholder:text-pro-text-muted focus:outline-none"
          />

          {isLoading ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop generating"
              title="Stop generating"
              className="min-w-[44px] min-h-[44px] lg:min-w-8 lg:min-h-8 w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 bg-pro-elevated border border-pro-border text-pro-text-primary hover:border-pro-border-strong active:bg-pro-base transition-colors"
            >
              <Square size={16} strokeWidth={1.75} fill="currentColor" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleSend()}
              disabled={!text.trim()}
              aria-label="Send message"
              className={twMerge(
                'min-w-[44px] min-h-[44px] lg:min-w-8 lg:min-h-8 w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 transition-colors',
                text.trim()
                  ? 'bg-pro-accent text-white hover:bg-blue-600 active:bg-blue-700'
                  : 'bg-pro-elevated text-pro-text-muted cursor-not-allowed'
              )}
            >
              <ArrowUp size={16} strokeWidth={1.75} />
            </button>
          )}
        </div>

        <p className="text-xs font-mono text-pro-text-muted">
          Enter to send · Shift+Enter newline · / for commands
        </p>
      </div>
    </div>
  );
};

export default InputBar;
