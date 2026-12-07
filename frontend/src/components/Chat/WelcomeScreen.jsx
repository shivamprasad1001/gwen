import React from 'react';

const STARTER_PROMPTS = [
  'Summarize Shivam’s AI engineering experience and availability',
  'List his latest public GitHub repositories and stars',
  'Explain OrchestratorFlow and its 88% benchmark result',
  'What is his RL/MARL research focus and PhD target?',
];

const WelcomeScreen = ({ onSendMessage }) => {
  return (
    <div className="w-full max-w-[72ch] mx-auto pt-6 pb-4">
      <p className="text-sm text-pro-text-secondary mb-3">
        Ask about Shivam Prasad&apos;s engineering experience, public GitHub repos, or RL/MARL research.
      </p>

      <div className="flex flex-wrap gap-2">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onSendMessage?.(prompt)}
            className="text-left px-3 py-1.5 rounded-md border border-pro-border bg-pro-surface hover:bg-pro-elevated hover:border-pro-border-strong active:bg-pro-base text-sm text-pro-text-secondary hover:text-pro-text-primary transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
};

export default WelcomeScreen;
