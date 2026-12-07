import React from 'react';
import gwenAvatar from '../../assets/gwen-avatar.svg';

const NAV_ITEMS = [
  { id: 'chat', label: 'Chat & Citations', path: '/chat' },
  { id: 'knowledge', label: 'Knowledge Base', path: '/knowledge' },
  { id: 'inspector', label: 'RAG Inspector', path: '/inspector' },
];

export default function WorkspaceHeader({
  activeView = 'chat',
  onNavigate,
  statusText = 'Live RAG',
  statusOk = true,
  actionButton = null,
  onToggleHistory = null,
}) {
  return (
    <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-4 sm:px-6 py-3">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-gutter-md">
        {/* Brand & Persona Identity */}
        <div className="flex items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="flex items-center gap-gutter-sm text-left rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            aria-label="Go to Gwen landing page"
          >
            <img
              src={gwenAvatar}
              alt="Gwen AI orbital avatar"
              className="w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest shrink-0"
            />
            <div className="flex flex-col">
              <div className="flex items-baseline gap-gutter-sm">
                <span className="font-headline italic text-headline-md text-light-on-surface">
                  Gwen
                </span>
                <span className="font-mono text-mono-sm text-light-primary">
                  RAG v2.4
                </span>
              </div>
              <span className="font-body text-body-sm text-light-on-surface-variant hidden sm:inline">
                Shivam Prasad · AI/ML &amp; RL Researcher
              </span>
            </div>
          </button>
        </div>

        {/* Shell Navigation */}
        <nav
          aria-label="Workspace views"
          className="hidden md:flex items-center gap-gutter-xs bg-light-surface-container-low border border-light-outline-variant rounded-md p-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.path)}
                aria-current={isActive ? 'page' : undefined}
                className={
                  isActive
                    ? 'px-3 py-1.5 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-md transition-colors duration-state-change ease-state-change'
                    : 'px-3 py-1.5 rounded text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container font-label text-label-md transition-colors duration-state-change ease-state-change'
                }
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Live Grounding Status & Actions */}
        <div className="flex items-center gap-gutter-sm sm:gap-gutter-md">
          <div className="hidden lg:flex items-center gap-gutter-xs px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant">
            <span
              role="status"
              aria-label="Backend status"
              className={`inline-block w-2 h-2 rounded-full ${statusOk ? 'bg-success' : 'bg-light-outline'}`}
            />
            <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
              {statusText}
            </span>
          </div>

          {onToggleHistory && (
            <button
              type="button"
              onClick={onToggleHistory}
              aria-label="Open conversation history"
              className="inline-flex items-center justify-center gap-gutter-xs px-3 py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-[0.98] transition-colors transition-transform duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                history
              </span>
              <span className="font-label text-label-md hidden sm:inline">History</span>
            </button>
          )}

          {actionButton}
        </div>
      </div>

      {/* Mobile Navigation Strip */}
      <nav
        aria-label="Mobile workspace views"
        className="flex md:hidden items-center gap-gutter-xs bg-light-surface-container-low border border-light-outline-variant rounded-md p-1 mt-3 overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.path)}
              aria-current={isActive ? 'page' : undefined}
              className={
                isActive
                  ? 'flex-1 whitespace-nowrap px-3 py-1.5 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-md'
                  : 'flex-1 whitespace-nowrap px-3 py-1.5 rounded text-light-on-surface-variant hover:text-light-on-surface font-label text-label-md'
              }
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
