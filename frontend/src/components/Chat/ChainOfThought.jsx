import React, { useState, useEffect } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  GitBranch,
  Globe,
  Search,
  Terminal,
} from 'lucide-react';
import { twMerge } from 'tailwind-merge';

const COT_PREF_KEY = 'gwen_cot_expanded';

const getStepIcon = (step) => {
  if (step.tool === 'list_github_repos' || step.tool === 'get_project') {
    return <GitBranch size={14} strokeWidth={1.75} className="text-pro-text-secondary flex-shrink-0" />;
  }
  if (step.tool === 'read_portfolio_page') {
    return <Globe size={14} strokeWidth={1.75} className="text-pro-text-secondary flex-shrink-0" />;
  }
  if (step.stage === 'retrieve' || step.tool === 'search_knowledge') {
    return <Search size={14} strokeWidth={1.75} className="text-pro-text-secondary flex-shrink-0" />;
  }
  if (step.stage === 'tool') {
    return <Terminal size={14} strokeWidth={1.75} className="text-pro-text-secondary flex-shrink-0" />;
  }
  return <Check size={14} strokeWidth={1.75} className="text-pro-ok flex-shrink-0" />;
};

const readSessionToggle = () => {
  try {
    return sessionStorage.getItem(COT_PREF_KEY) === 'true';
  } catch {
    return false;
  }
};

const ChainOfThought = ({ steps = [], isStreaming = false, provider = '' }) => {
  const [expanded, setExpanded] = useState(readSessionToggle);

  useEffect(() => {
    if (!isStreaming) {
      try {
        if (sessionStorage.getItem(COT_PREF_KEY) === null) {
          setExpanded(false);
        }
      } catch {
        setExpanded(false);
      }
    }
  }, [isStreaming]);

  if (!steps || steps.length === 0) return null;

  const handleToggle = () => {
    setExpanded((prev) => {
      const next = !prev;
      try {
        sessionStorage.setItem(COT_PREF_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const totalMs = steps.reduce((acc, s) => acc + (typeof s.ms === 'number' ? s.ms : 0), 0);
  const timeLabel = totalMs >= 1000 ? `${(totalMs / 1000).toFixed(1)}s` : `${Math.round(totalMs)}ms`;
  const retrieveStep = steps.find((s) => s.stage === 'retrieve');
  const summaryLabel = retrieveStep
    ? `${retrieveStep.label}${totalMs > 0 ? `, ${timeLabel}` : ''}${provider ? ` · ${provider}` : ''}`
    : `${steps.length} step${steps.length === 1 ? '' : 's'}${totalMs > 0 ? `, ${timeLabel}` : ''}`;

  return (
    <div className="mb-3 rounded-lg border border-pro-border bg-pro-surface overflow-hidden">
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={expanded}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs text-pro-text-secondary hover:bg-pro-elevated active:bg-pro-base transition-colors"
      >
        <span className="font-mono truncate">
          {isStreaming ? 'Running retrieval and tools...' : summaryLabel}
        </span>
        {expanded ? (
          <ChevronDown size={16} strokeWidth={1.75} className="text-pro-text-secondary flex-shrink-0" />
        ) : (
          <ChevronRight size={16} strokeWidth={1.75} className="text-pro-text-secondary flex-shrink-0" />
        )}
      </button>

      <div
        className={twMerge(
          'grid transition-[grid-template-rows] duration-150 ease-out',
          expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        )}
      >
        <div className="overflow-hidden">
          <div className="px-3 pb-2.5 pt-2 border-t border-pro-border flex flex-col gap-2">
            {steps.map((step, i) => (
              <div
                key={`${step.stage}-${step.tool || ''}-${i}`}
                className="flex items-start gap-2 text-xs text-pro-text-secondary"
              >
                <div className="mt-0.5">{getStepIcon(step)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-pro-text-primary truncate">
                      {step.label}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-pro-text-muted flex-shrink-0">
                      {step.status === 'running' ? 'running' : typeof step.ms === 'number' ? `${step.ms}ms` : 'done'}
                    </span>
                  </div>
                  {step.detail && (
                    <p className="font-mono text-xs text-pro-text-muted truncate mt-0.5">
                      {step.detail}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChainOfThought;
