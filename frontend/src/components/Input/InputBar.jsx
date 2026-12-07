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
    <div className="w-full px-4 md:px-6 pb-[max(1rem,env(safe-area-inset-bottom))] md:pb-4 pt-2 bg-pro-base border-t border-pro-border">
      <div className="max-w-3xl mx-auto flex flex-col gap-2 relative">
        {filteredCommands.length > 0 && (
          <div className="w-full rounded-md border border-pro-border bg-pro-surface p-1 animate-step-in">
            {filteredCommands.map((item) => (
              <button
                key={item.cmd}
                type="button"
                onClick={() => handleSend(item.prompt)}
                className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-sm text-left hover:bg-pro-elevated transition-colors"
              >
                <span className="inline-flex items-center gap-2 font-mono text-xs font-medium text-pro-accent-text">
                  <Terminal size={16} strokeWidth={1.75} className="text-pro-text-secondary" />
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

        <div className="w-full flex items-end gap-2 bg-pro-surface border border-pro-border rounded-lg p-2 pl-3 focus-within:border-pro-accent transition-colors">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder="Ask about Shivam's projects, GitHub repos, or research... (/ for commands)"
            rows={1}
            className="flex-1 bg-transparent border-none resize-none py-1.5 font-sans text-sm text-pro-text-primary leading-relaxed placeholder:text-pro-text-muted focus:outline-none"
          />

          {isLoading ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop generating"
              title="Stop generating"
              className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 bg-pro-elevated border border-pro-border text-pro-text-primary hover:bg-zinc-700 transition-colors"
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
                'w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 transition-colors',
                text.trim()
                  ? 'bg-pro-accent text-white hover:bg-blue-600'
                  : 'bg-pro-elevated text-pro-text-muted cursor-not-allowed'
              )}
            >
              <ArrowUp size={16} strokeWidth={1.75} />
            </button>
          )}
        </div>

        <p className="text-[11px] font-mono text-pro-text-muted">
          Enter to send · Shift+Enter for newline · Grounded in KB &amp; live GitHub
        </p>
      </div>
    </div>
  );
};

export default InputBar;
