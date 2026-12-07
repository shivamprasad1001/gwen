import React from 'react';

const FollowUpSuggestions = ({ suggestions, visible, onSelect }) => {
  if (!visible || !suggestions || suggestions.length === 0) return null;

  return (
    <div className="w-full flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
      {suggestions.map((text, idx) => (
        <button
          key={idx}
          type="button"
          onClick={() => onSelect(text)}
          className="flex-shrink-0 px-3 py-1 rounded-md border border-pro-border bg-pro-surface hover:bg-pro-elevated text-xs text-pro-text-secondary hover:text-pro-text-primary transition-colors whitespace-nowrap"
        >
          {text}
        </button>
      ))}
    </div>
  );
};

export default FollowUpSuggestions;
