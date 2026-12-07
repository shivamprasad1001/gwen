import { BookOpen, History, PanelLeftClose, PanelLeftOpen } from 'lucide-react';

const Header = ({
  onDocsClick,
  onToggleHistory,
  dossierOpen,
  onToggleDossier,
}) => {
  return (
    <header className="flex items-center gap-3 px-4 md:px-6 py-3 border-b border-pro-border bg-pro-base z-30">
      {onToggleDossier && (
        <button
          type="button"
          onClick={onToggleDossier}
          title={dossierOpen ? 'Hide dossier' : 'Show dossier'}
          aria-label={dossierOpen ? 'Hide dossier' : 'Show dossier'}
          className="hidden lg:inline-flex items-center justify-center p-2 rounded-md text-pro-text-secondary hover:text-pro-text-primary hover:bg-pro-elevated border border-pro-border transition-colors"
        >
          {dossierOpen ? (
            <PanelLeftClose size={16} strokeWidth={1.75} />
          ) : (
            <PanelLeftOpen size={16} strokeWidth={1.75} />
          )}
        </button>
      )}

      <div className="flex items-baseline gap-2 min-w-0">
        <h1 className="text-md font-semibold text-pro-text-primary leading-tight">
          Gwen
        </h1>
        <span className="font-mono text-xs text-pro-text-muted truncate">
          Shivam Prasad · Knowledge Base &amp; GitHub
        </span>
      </div>

      <div className="ml-auto flex items-center gap-2">
        {onToggleHistory && (
          <button
            type="button"
            onClick={onToggleHistory}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-pro-text-secondary hover:text-pro-text-primary hover:bg-pro-elevated border border-pro-border transition-colors"
          >
            <History size={16} strokeWidth={1.75} />
            <span className="hidden sm:inline">Sessions</span>
          </button>
        )}

        <button
          type="button"
          onClick={onDocsClick}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-pro-text-secondary hover:text-pro-text-primary hover:bg-pro-elevated border border-pro-border transition-colors"
        >
          <BookOpen size={16} strokeWidth={1.75} />
          <span className="hidden sm:inline">API Docs</span>
        </button>

        <div className="hidden md:flex items-center gap-1.5 px-2 py-1 text-xs font-mono text-pro-text-secondary">
          <span className="w-1.5 h-1.5 rounded-full bg-pro-ok" aria-hidden="true" />
          <span>ready</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
