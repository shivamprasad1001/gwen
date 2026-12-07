import { BookOpen, Sparkles } from 'lucide-react';
import gwenAvatarUrl from '../../assets/gwen-avatar.svg';

const Header = ({ onDocsClick }) => {
  return (
    <header className="flex items-center gap-3 px-6 py-3.5 pl-14 md:pl-16 border-b border-pro-border glass z-30">
      <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 border border-pro-border bg-white shadow-pro-soft">
        <img
          src={gwenAvatarUrl}
          width="40"
          height="40"
          alt="Gwen avatar"
          className="block w-full h-full"
        />
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <h1 className="font-lora text-[17px] font-semibold text-pro-text-primary leading-tight">
            Gwen
          </h1>
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-pro-accent-soft text-pro-accent border border-pro-accent/20">
            <Sparkles size={10} />
            Live Agent
          </span>
        </div>
        <p className="font-sans text-[12px] text-pro-text-secondary">
          Shivam Prasad&apos;s digital twin · GitHub &amp; Portfolio connected
        </p>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <button
          onClick={onDocsClick}
          className="text-[13px] font-medium text-pro-text-secondary hover:text-pro-accent transition-colors border-r border-pro-border pr-3 hidden sm:block"
        >
          API Docs
        </button>
        <button
          onClick={onDocsClick}
          className="sm:hidden p-2 text-pro-text-secondary hover:text-pro-accent hover:bg-pro-surface rounded-lg transition-colors flex items-center justify-center"
          aria-label="API Documentation"
          title="API Documentation"
        >
          <BookOpen size={18} />
        </button>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
          <div className="w-[6px] h-[6px] rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[11px] text-emerald-700 font-medium">online</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
