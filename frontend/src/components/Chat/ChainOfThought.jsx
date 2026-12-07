import React, { useState, useEffect } from 'react';
import {
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  GitBranch,
  Globe,
  Loader2,
  Search,
  Wrench,
} from 'lucide-react';
import { twMerge } from 'tailwind-merge';

const getStepIcon = (step) => {
  if (step.status === 'running') {
    return <Loader2 size={13} className="animate-spin text-pro-accent flex-shrink-0" />;
  }
  if (step.tool === 'list_github_repos' || step.tool === 'get_project') {
    return <GitBranch size={13} className="text-pro-accent flex-shrink-0" />;
  }
  if (step.tool === 'read_portfolio_page') {
    return <Globe size={13} className="text-pro-accent flex-shrink-0" />;
  }
  if (step.stage === 'retrieve' || step.tool === 'search_knowledge') {
    return <Search size={13} className="text-pro-accent flex-shrink-0" />;
  }
  if (step.stage === 'tool') {
    return <Wrench size={13} className="text-pro-accent flex-shrink-0" />;
  }
  if (step.status === 'done') {
    return <CheckCircle2 size={13} className="text-emerald-600 flex-shrink-0" />;
  }
  return <Brain size={13} className="text-pro-accent flex-shrink-0" />;
};

const ChainOfThought = ({ steps = [], isStreaming = false, provider = '' }) => {
  const [expanded, setExpanded] = useState(isStreaming);

  useEffect(() => {
    if (isStreaming) {
      setExpanded(true);
    }
  }, [isStreaming]);

  if (!steps || steps.length === 0) return null;

  const toolCount = steps.filter((s) => s.stage === 'tool').length;
  const summaryParts = [`${steps.length} step${steps.length === 1 ? '' : 's'}`];
  if (toolCount > 0) summaryParts.push(`${toolCount} live tool${toolCount === 1 ? '' : 's'}`);
  if (provider) summaryParts.push(provider);

  return (
    <div className="mb-2.5 rounded-md border border-pro-border bg-pro-surface/70 overflow-hidden transition-all duration-300">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs font-medium text-pro-text-secondary hover:bg-pro-surface transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0">
          {isStreaming ? (
            <Loader2 size={13} className="animate-spin text-pro-accent flex-shrink-0" />
          ) : (
            <Brain size={13} className="text-pro-accent flex-shrink-0" />
          )}
          <span className="truncate font-sans">
            {isStreaming ? 'Agent Chain of Thought...' : `Chain of Thought · ${summaryParts.join(' · ')}`}
          </span>
        </div>
        {expanded ? (
          <ChevronDown size={14} className="text-pro-text-muted flex-shrink-0" />
        ) : (
          <ChevronRight size={14} className="text-pro-text-muted flex-shrink-0" />
        )}
      </button>

      {expanded && (
        <div className="px-3 pb-2.5 pt-1 border-t border-pro-border/60 flex flex-col gap-1.5">
          {steps.map((step, i) => (
            <div
              key={`${step.stage}-${step.tool || ''}-${i}`}
              className={twMerge(
                'flex items-start gap-2 text-[12px] animate-step-in',
                step.status === 'running' ? 'text-pro-text-primary' : 'text-pro-text-secondary'
              )}
            >
              <div className="mt-0.5">{getStepIcon(step)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium truncate">{step.label}</span>
                  {typeof step.ms === 'number' && (
                    <span className="font-mono text-[10px] text-pro-text-muted flex-shrink-0">
                      {step.ms}ms
                    </span>
                  )}
                </div>
                {step.detail && (
                  <p className="font-mono text-[11px] text-pro-text-muted truncate mt-0.5">
                    {step.detail}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChainOfThought;
