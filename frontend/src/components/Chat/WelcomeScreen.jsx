import React from 'react';
import { GitBranch, Globe, Brain, Briefcase, Sparkles } from 'lucide-react';
import gwenAvatarUrl from '../../assets/gwen-avatar.svg';

const AGENT_CARDS = [
  {
    icon: GitBranch,
    title: 'Live GitHub Repos',
    subtitle: 'Inspect public repos, stars & READMEs',
    prompt: "Show me Shivam's latest public GitHub repositories and what he's building",
  },
  {
    icon: Brain,
    title: 'RL & MARL Research',
    subtitle: 'OrchestratorFlow, PPO Debate & PhD goals',
    prompt: 'Tell me about OrchestratorFlow and Shivam’s RL/MARL research',
  },
  {
    icon: Globe,
    title: 'Portfolio & Projects',
    subtitle: 'Read live portfolio & technical deep dives',
    prompt: 'Summarize Shivam’s top AI engineering projects from his portfolio',
  },
  {
    icon: Briefcase,
    title: 'TriviLabs & Hiring',
    subtitle: 'Agency services, experience & resume',
    prompt: 'What is TriviLabs and is Shivam available for AI/ML roles?',
  },
];

const WelcomeScreen = ({ onSendMessage }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 max-w-2xl mx-auto animate-fade-in-up">
      {/* Animated Avatar */}
      <div className="relative mb-5">
        <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-[#E8D5BE] shadow-pro-md animate-float animate-pulse-glow bg-white">
          <img
            src={gwenAvatarUrl}
            width="80"
            height="80"
            alt="Gwen"
            className="block w-full h-full"
          />
        </div>
        <span className="absolute -bottom-1 -right-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-pro-accent text-white shadow-pro-soft">
          <Sparkles size={10} />
          Agent
        </span>
      </div>

      <h2 className="font-lora text-2xl md:text-3xl font-medium text-pro-text-primary text-center mb-2">
        Hey, I&apos;m Gwen
      </h2>

      <p className="font-sans text-[15px] text-pro-text-secondary text-center leading-relaxed max-w-lg mb-6">
        Shivam Prasad&apos;s live AI digital twin — connected to his knowledge base,
        public GitHub repositories, and portfolio with InfoCite verification.
      </p>

      {/* Live Agent Capability Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
        {AGENT_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.title}
              type="button"
              onClick={() => onSendMessage?.(card.prompt)}
              className="group text-left p-3.5 rounded-md border border-pro-border bg-white/80 hover:bg-white hover:border-pro-accent/60 hover:shadow-pro-soft transition-all duration-200 flex items-start gap-3"
            >
              <div className="w-8 h-8 rounded-sm bg-pro-accent-soft text-pro-accent flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                <Icon size={16} />
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-pro-text-primary group-hover:text-pro-accent transition-colors">
                  {card.title}
                </div>
                <div className="text-[12px] text-pro-text-secondary leading-snug mt-0.5">
                  {card.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default WelcomeScreen;
