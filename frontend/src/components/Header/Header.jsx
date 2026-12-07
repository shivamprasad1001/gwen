import { BookOpen, History, PanelLeftClose, PanelLeftOpen, Sparkles } from 'lucide-react';
import gwenAvatarUrl from '../../assets/gwen-avatar.svg';

const Header = ({
  onDocsClick,
  onToggleHistory,
  dossierOpen,
  onToggleDossier,
}) => {
  return (
    <header className="flex items-center gap-3 px-4 md:px-6 py-3 border-b border-pro-border glass z-30">
      {onToggleDossier && (
        <button
          type="button"
          onClick={onToggleDossier}
          title={dossierOpen ? 'Focus chat' : 'Show Shivam Dossier'}
          className="hidden lg:inline-flex items-center justify-center p-2 rounded-sm text-pro-text-secondary hover:text-pro-text-primary hover:bg-white/5 border border-pro-border transition-colors"
        >
          {dossierOpen ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
        </button>
      )}

      <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 border border-pro-cyan/30 bg-pro-elevated shadow-glow-cyan">
        <img
          src={gwenAvatarUrl}
          width="36"
          height="36"
          alt="Gwen avatar"
          className="block w-full h-full"
        />
      </div>

      <div className="flex flex-col min-w-0">
        <div className="flex items-center gap-2">
          <h1 className="text-[15px] font-semibold text-pro-text-primary leading-tight tracking-tight">
            Gwen AI
          </h1>
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-pro-accent-soft text-indigo-300 border border-pro-accent/30">
            <Sparkles size={10} className="text-pro-cyan" />
            Digital Twin Agent
          </span>
        </div>
        <p className="text-[11px] text-pro-text-muted truncate">
          Shivam Prasad · Live GitHub + Portfolio + Hybrid RAG
        </p>
      </div>

      <div className="ml-auto flex items-center gap-2">
        {onToggleHistory && (
          <button
            type="button"
            onClick={onToggleHistory}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm text-xs font-medium text-pro-text-secondary hover:text-pro-text-primary hover:bg-white/5 border border-pro-border transition-colors"
          >
            <History size={14} />
            <span className="hidden sm:inline">Sessions</span>
          </button>
        )}

        <button
          type="button"
          onClick={onDocsClick}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm text-xs font-medium text-pro-text-secondary hover:text-pro-cyan hover:bg-white/5 border border-pro-border transition-colors"
        >
          <BookOpen size={14} />
          <span className="hidden sm:inline">API Docs</span>
        </button>

        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
          <div className="w-[6px] h-[6px] rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[11px] font-mono text-emerald-400">online</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
