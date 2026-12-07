import React, { useState } from 'react';
import { FileText, X } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

const InfoCite = ({ sources = [], retrievedChunks = [] }) => {
  const [selectedIdx, setSelectedIdx] = useState(null);

  if (!Array.isArray(sources) || sources.length === 0) return null;

  const activeSource = selectedIdx !== null ? sources[selectedIdx] : null;
  const matchingChunk =
    activeSource &&
    retrievedChunks.find(
      (c) =>
        c.source === activeSource.source &&
        (!activeSource.section || c.section === activeSource.section)
    );

  return (
    <div className="w-full max-w-2xl flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-pro-text-muted">
          Sources
        </span>
        {sources.map((src, i) => {
          const isSelected = selectedIdx === i;
          return (
            <button
              key={`${src.source}-${src.section}-${i}`}
              type="button"
              onClick={() => setSelectedIdx(isSelected ? null : i)}
              className={twMerge(
                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border transition-colors',
                isSelected
                  ? 'bg-pro-accent text-white border-pro-accent'
                  : 'bg-pro-surface border-pro-border text-pro-accent-text hover:bg-pro-elevated'
              )}
              title="Inspect source excerpt"
            >
              <span className="font-mono text-[11px] opacity-80">[{i + 1}]</span>
              <span className="font-medium">
                {src.source.replace(/\.(md|json)$/i, '')}
              </span>
              {src.section && (
                <span className="opacity-80 truncate max-w-[140px]">
                  · {src.section}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeSource && (
        <div className="rounded-md border border-pro-border bg-pro-surface p-3 animate-step-in">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-2 text-xs font-medium text-pro-text-primary">
              <FileText size={16} strokeWidth={1.75} className="text-pro-text-secondary" />
              <span>{activeSource.source}</span>
              {activeSource.section && (
                <span className="text-pro-text-secondary">
                  — {activeSource.section}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSelectedIdx(null)}
              aria-label="Close source preview"
              className="p-1 rounded-md hover:bg-pro-elevated text-pro-text-secondary"
            >
              <X size={16} strokeWidth={1.75} />
            </button>
          </div>
          <p className="text-xs leading-relaxed text-pro-text-secondary">
            {matchingChunk?.excerpt ||
              'Retrieved from Shivam Prasad’s knowledge base.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default InfoCite;
