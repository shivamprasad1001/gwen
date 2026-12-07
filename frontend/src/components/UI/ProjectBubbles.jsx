import React from 'react';

const TECH_KEYWORDS = [
  'Python',
  'FastAPI',
  'LangGraph',
  'PPO',
  'Gymnasium',
  'PyTorch',
  'React',
  'Vite',
  'Pinecone',
  'MongoDB',
  'YOLOv8',
  'ResNet-50',
  'Grad-CAM',
  'Label Studio',
  'BM25',
  'Hybrid RAG',
];

function parseTitleAndStatus(rawTitle = '', explicitStatus = '') {
  const match = rawTitle.match(/\(([^)]+)\)\s*$/);
  if (match) {
    return {
      cleanTitle: rawTitle.replace(match[0], '').trim(),
      badgeText: match[1].trim(),
    };
  }
  return {
    cleanTitle: rawTitle,
    badgeText: explicitStatus || null,
  };
}

function getBadgeStyles(status = '') {
  const normalized = status.toLowerCase();
  if (normalized.includes('review')) {
    return 'bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant';
  }
  if (normalized.includes('progress')) {
    return 'bg-light-surface-container-high text-light-tertiary border border-light-outline-variant';
  }
  if (normalized.includes('production') || normalized.includes('shipped') || normalized.includes('success')) {
    return 'bg-success text-on-success';
  }
  return 'bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant';
}

function renderHighlightedDescription(text = '') {
  const escaped = TECH_KEYWORDS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp(`(${escaped.join('|')})`, 'g');
  const parts = text.split(pattern);

  return parts.map((part, idx) => {
    if (TECH_KEYWORDS.includes(part)) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-light-surface-container border border-light-outline-variant font-mono text-mono-sm text-light-primary font-medium"
        >
          {part}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function GitHubIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

export default function ProjectBubbles({ projects = [] }) {
  return (
    <div className="w-full flex flex-col gap-6">
      {projects.map((project, idx) => {
        const rawTitle = project.title || project.name || 'Project';
        const explicitStatus = project.status || project.tag || '';
        const { cleanTitle, badgeText } = parseTitleAndStatus(rawTitle, explicitStatus);
        const description = project.description || project.summary || '';
        const githubUrl = project.githubUrl || project.github_url || null;
        const liveUrl = project.liveUrl || project.live_url || null;

        return (
          <article
            key={project.id || cleanTitle || idx}
            style={{ animationDelay: `${idx * 60}ms` }}
            className="bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-light-primary transition-all duration-state-change ease-state-change p-6 animate-surface-enter"
          >
            <header className="flex flex-wrap items-center gap-2.5 mb-3">
              <h3 className="font-title text-lg font-bold text-light-on-surface">
                {cleanTitle}
              </h3>

              {badgeText && (
                <span
                  className={`font-label text-xs font-semibold px-2.5 py-0.5 rounded-full ${getBadgeStyles(
                    badgeText
                  )}`}
                >
                  {badgeText}
                </span>
              )}
            </header>

            <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed text-pretty">
              {renderHighlightedDescription(description)}
            </p>

            {(githubUrl || liveUrl) && (
              <footer className="flex flex-wrap items-center gap-4 mt-4 pt-3 border-t border-light-outline-variant">
                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-light-primary hover:underline"
                  >
                    <GitHubIcon className="w-4 h-4 shrink-0" />
                    <span>GitHub</span>
                  </a>
                )}

                {liveUrl && (
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-light-tertiary hover:underline"
                  >
                    <span>Live Demo</span>
                    <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                )}
              </footer>
            )}
          </article>
        );
      })}
    </div>
  );
}
