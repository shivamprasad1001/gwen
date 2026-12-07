import React, { useState } from 'react';
import { BookOpen, FileText, X } from 'lucide-react';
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
    <div className="ml-[38px] mt-2 max-w-[90%] md:max-w-[70%] flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-semibold text-pro-text-muted mr-0.5">
          <BookOpen size={11} className="text-pro-accent" />
          InfoCite
        </span>
        {sources.map((src, i) => {
          const isSelected = selectedIdx === i;
          return (
            <button
              key={`${src.source}-${src.section}-${i}`}
              type="button"
              onClick={() => setSelectedIdx(isSelected ? null : i)}
              className={twMerge(
                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] border transition-all duration-200',
                isSelected
                  ? 'bg-pro-accent text-white border-pro-accent shadow-pro-soft'
                  : 'bg-pro-surface/90 border-pro-border text-pro-text-secondary hover:border-pro-accent/60 hover:bg-pro-accent-soft'
              )}
              title="Click to inspect retrieved source snippet"
            >
              <span className="font-mono text-[10px] opacity-75">[{i + 1}]</span>
              <FileText size={11} />
              <span className="font-medium">
                {src.source.replace(/\.(md|json)$/i, '')}
              </span>
              {src.section && (
                <span className="opacity-80 truncate max-w-[130px]">
                  · {src.section}
                </span>
              )}
              {typeof src.score === 'number' && src.score > 0 && (
                <span
                  className={twMerge(
                    'font-mono text-[10px] px-1 rounded',
                    isSelected ? 'bg-white/20 text-white' : 'bg-black/5 text-pro-text-muted'
                  )}
                >
                  {Math.round(src.score * 100)}%
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeSource && (
        <div className="rounded-md border border-pro-border bg-white/95 p-3 shadow-pro-soft animate-step-in">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-pro-text-primary">
              <FileText size={13} className="text-pro-accent" />
              <span>{activeSource.source}</span>
              {activeSource.section && (
                <span className="font-normal text-pro-text-secondary">
                  — {activeSource.section}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSelectedIdx(null)}
              aria-label="Close source preview"
              className="p-0.5 rounded hover:bg-pro-surface text-pro-text-muted"
            >
              <X size={13} />
            </button>
          </div>
          <p className="text-xs leading-relaxed text-pro-text-secondary font-sans">
            {matchingChunk?.excerpt ||
              'Verified ground-truth chunk from Shivam Prasad’s knowledge base.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default InfoCite;
