import React from 'react';

const STARTER_PROMPTS = [
  'Summarize Shivam’s AI engineering experience and availability',
  'List his latest public GitHub repositories and stars',
  'Explain OrchestratorFlow and its 88% benchmark result',
  'What is his RL/MARL research focus and PhD target?',
];

const WelcomeScreen = ({ onSendMessage }) => {
  return (
    <div className="flex-1 flex flex-col justify-end pb-6 pt-8 max-w-2xl">
      <p className="text-sm text-pro-text-secondary mb-4">
        Ask about Shivam Prasad&apos;s engineering work, public GitHub repositories, or RL/MARL research.
      </p>

      <div className="flex flex-col items-start gap-2">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onSendMessage?.(prompt)}
            className="text-left px-3 py-2 rounded-md border border-pro-border bg-pro-surface hover:bg-pro-elevated hover:border-zinc-700 text-xs text-pro-text-secondary hover:text-pro-text-primary transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
};

export default WelcomeScreen;
