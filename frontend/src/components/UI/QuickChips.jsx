import React from 'react';

const QuickChips = ({ suggestions, onChipClick }) => {
  return (
    <div className="flex flex-wrap justify-center gap-2 mt-8 animate-in fade-in slide-in-from-bottom-5 duration-700">
      {suggestions.map((s, idx) => (
        <button
          key={idx}
          onClick={() => onChipClick(s)}
          className="px-4 py-2 rounded-xl border border-pro-border bg-pro-surface text-[13px] text-pro-text-secondary transition-all duration-200 hover:border-pro-accent hover:text-pro-accent hover:bg-pro-accent-soft shadow-sm"
        >
          {s}
        </button>
      ))}
    </div>
  );
};

export default QuickChips;
