import React, { useState, useEffect, useRef } from 'react';
import { ExternalLink, FileText, X } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

const resolveSourceUrl = (source) => {
  const s = (source || '').toLowerCase();
  if (s.includes('trivilabs')) return 'https://trivilabs.in';
  if (s.includes('projects') || s.includes('research')) {
    return 'https://github.com/shivamprasad1001';
  }
  return 'https://shivamprasad1001.in';
};

const InfoCite = ({ sources = [], retrievedChunks = [] }) => {
  const [selectedIdx, setSelectedIdx] = useState(null);
  const triggerRefs = useRef([]);

  useEffect(() => {
    if (selectedIdx === null) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        const idxToFocus = selectedIdx;
        setSelectedIdx(null);
        requestAnimationFrame(() => {
          triggerRefs.current[idxToFocus]?.focus();
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIdx]);

  if (!Array.isArray(sources) || sources.length === 0) return null;

  const activeSource = selectedIdx !== null ? sources[selectedIdx] : null;
  const matchingChunk =
    activeSource &&
    retrievedChunks.find(
      (c) =>
        c.source === activeSource.source &&
        (!activeSource.section || c.section === activeSource.section)
    );

  const handleClose = () => {
    const idxToFocus = selectedIdx;
    setSelectedIdx(null);
    if (idxToFocus !== null) {
      requestAnimationFrame(() => {
        triggerRefs.current[idxToFocus]?.focus();
      });
    }
  };

  return (
    <div className="w-full flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-mono text-xs text-pro-text-muted">Sources:</span>
        {sources.map((src, i) => {
          const isSelected = selectedIdx === i;
          return (
            <button
              key={`${src.source}-${src.section}-${i}`}
              ref={(el) => {
                triggerRefs.current[i] = el;
              }}
              type="button"
              onClick={() => setSelectedIdx(isSelected ? null : i)}
              aria-expanded={isSelected}
              className={twMerge(
                'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs border transition-colors',
                isSelected
                  ? 'bg-pro-elevated border-pro-accent text-pro-text-primary'
                  : 'bg-pro-surface border-pro-border text-pro-accent-text hover:bg-pro-elevated hover:border-pro-border-strong'
              )}
            >
              <span className="font-mono">[{i + 1}]</span>
              <span>{src.source.replace(/\.(md|json)$/i, '')}</span>
              {src.section && (
                <span className="text-pro-text-muted truncate max-w-[140px]">
                  · {src.section}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeSource && (
        <div
          role="dialog"
          aria-label={`Source ${activeSource.source}`}
          className="rounded-lg border border-pro-border bg-pro-surface p-3 animate-step-in"
        >
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-sm font-medium text-pro-text-primary">
                <FileText size={16} strokeWidth={1.75} className="text-pro-text-secondary flex-shrink-0" />
                <span className="truncate">{activeSource.source}</span>
                {activeSource.section && (
                  <span className="text-pro-text-secondary font-normal truncate">
                    — {activeSource.section}
                  </span>
                )}
              </div>
              <a
                href={activeSource.url || resolveSourceUrl(activeSource.source)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-mono text-pro-accent-text hover:underline mt-0.5"
              >
                {activeSource.url || resolveSourceUrl(activeSource.source)}
                <ExternalLink size={12} strokeWidth={1.75} />
              </a>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close source drawer"
              className="p-1 rounded-md text-pro-text-secondary hover:text-pro-text-primary hover:bg-pro-elevated transition-colors"
            >
              <X size={16} strokeWidth={1.75} />
            </button>
          </div>
          <p className="text-sm leading-relaxed text-pro-text-secondary">
            {matchingChunk?.excerpt ||
              'Retrieved from Shivam Prasad’s curated knowledge base.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default InfoCite;
