import React, { useState } from 'react';
import gwenAvatar from '../../assets/gwen-avatar.svg';
import ProjectBubbles from '../UI/ProjectBubbles';

const SAMPLE_PROMPTS = {
  marl: {
    label: 'OrchestratorFlow & RL/MARL',
    q: '“What is Shivam’s RL/MARL research focus in OrchestratorFlow?”',
    prompt: 'What is Shivam’s RL/MARL research focus in OrchestratorFlow?',
    description:
      'Queries Gwen’s live RAG pipeline over Shivam’s OrchestratorFlow research & multi-agent reinforcement learning notes.',
  },
  github: {
    label: 'Live GitHub repositories',
    q: '“Which public GitHub repositories best show his systems work?”',
    prompt: 'Which public GitHub repositories best show his systems work?',
    description:
      'Fetches live repository metadata, languages, and star counts directly from the backend GitHub integration.',
  },
  guard: {
    label: 'Test Scope Guard',
    q: '“Can Gwen write a generic Python web scraper for e-commerce?”',
    prompt: 'Can you write a generic Python web scraper for e-commerce?',
    description:
      'Tests Gwen’s out-of-scope guardrail when asked a generic coding question outside Shivam’s indexed sources.',
  },
};

export default function LandingPage({
  onNavigate,
  onAskInWorkspace,
  liveProfile = null,
}) {
  const [selectedKey, setSelectedKey] = useState('marl');
  const activeSample = SAMPLE_PROMPTS[selectedKey];

  const repoCount = liveProfile?.github?.repos?.length ?? '—';
  const projectCount = liveProfile?.featured_projects?.length ?? '—';
  const ghStatus = liveProfile?.github?.live ? 'Live' : liveProfile ? 'Cached' : '—';

  return (
    <div className="h-[100dvh] overflow-hidden flex flex-col bg-light-surface text-light-on-surface font-body">
      {/* Top Site Navigation */}
      <header className="shrink-0 z-20 bg-light-surface border-b border-light-outline-variant px-4 sm:px-6 py-2.5 sm:py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <img
              src={gwenAvatar}
              alt="Gwen AI orbital avatar"
              className="w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest shrink-0"
            />
            <div className="flex items-baseline gap-gutter-sm">
              <span className="font-headline italic text-headline-md text-light-on-surface">
                Gwen
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant hidden sm:inline">
                for {liveProfile?.owner || 'Shivam Prasad'}
              </span>
            </div>
          </div>

          <nav aria-label="Landing sections" className="hidden md:flex items-center gap-gutter-lg">
            <a
              href="#preview-section"
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change ease-state-change"
            >
              Ask Gwen
            </a>
            <a
              href="#scope-section"
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change ease-state-change"
            >
              Knowledge Scope
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-gutter-sm">
            <button
              type="button"
              onClick={() => onNavigate('/knowledge')}
              className="inline-flex items-center justify-center gap-gutter-xs px-3 py-1.5 sm:px-4 sm:py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change"
            >
              <span className="font-label text-label-sm sm:text-label-md">
                <span className="sm:hidden">Sources</span>
                <span className="hidden sm:inline">Inspect Sources</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/chat')}
              className="inline-flex items-center justify-center gap-gutter-xs px-3 py-1.5 sm:px-4 sm:py-2 rounded bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change"
            >
              <span className="font-label text-label-sm sm:text-label-md">
                <span className="sm:hidden">Chat</span>
                <span className="hidden sm:inline">Open Workspace</span>
              </span>
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Landing Content */}
      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col">
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-12 flex flex-col gap-8 sm:gap-section">
        {/* Hero Section (7/5 Editorial Split) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg animate-surface-enter">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span
                role="status"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success text-on-success"
              >
                <span className="font-label text-label-sm">
                  {liveProfile?.availability || 'Open to AI/ML & Research roles'}
                </span>
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                {liveProfile?.location || 'Ghaziabad, Delhi NCR'}
              </span>
            </div>

            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
              Ask Gwen anything about Shivam Prasad’s engineering, research, and code.
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              A RAG-powered personal assistant built for recruiters, hiring managers, and RL/MARL
              collaborators. Every response is streamed from the live backend and cites Shivam’s
              indexed knowledge base, public GitHub, and portfolio write-ups.
            </p>

            {/* Interactive Quick-Ask Prompt Bar */}
            <div className="flex flex-col gap-gutter-sm pt-2">
              <div
                className="flex flex-wrap items-center gap-gutter-sm"
                role="group"
                aria-label="Try a sample question"
              >
                <button
                  type="button"
                  aria-pressed={selectedKey === 'marl'}
                  onClick={() => setSelectedKey('marl')}
                  className={
                    selectedKey === 'marl'
                      ? 'inline-flex items-center gap-gutter-xs px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant hover:bg-light-surface-container-high transition-colors duration-state-change ease-state-change'
                      : 'inline-flex items-center gap-gutter-xs px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:border-light-primary hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change'
                  }
                >
                  <span className="font-label text-label-md">OrchestratorFlow &amp; RL/MARL</span>
                </button>

                <button
                  type="button"
                  aria-pressed={selectedKey === 'github'}
                  onClick={() => setSelectedKey('github')}
                  className={
                    selectedKey === 'github'
                      ? 'inline-flex items-center gap-gutter-xs px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant hover:bg-light-surface-container-high transition-colors duration-state-change ease-state-change'
                      : 'inline-flex items-center gap-gutter-xs px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:border-light-primary hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change'
                  }
                >
                  <span className="font-label text-label-md">Live GitHub repositories</span>
                </button>

                <button
                  type="button"
                  aria-pressed={selectedKey === 'guard'}
                  onClick={() => setSelectedKey('guard')}
                  className={
                    selectedKey === 'guard'
                      ? 'inline-flex items-center gap-gutter-xs px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant hover:bg-light-surface-container-high transition-colors duration-state-change ease-state-change'
                      : 'inline-flex items-center gap-gutter-xs px-3.5 py-1.5 rounded-full bg-light-surface-container-low text-light-tertiary border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change'
                  }
                >
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    verified_user
                  </span>
                  <span className="font-label text-label-md">Test Scope Guard</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Hero Showcase: Gwen Orbital Emblem + Live Server Telemetry */}
          <div className="lg:col-span-5 rounded-md bg-light-surface-container-low border border-light-outline-variant p-6 flex flex-col gap-gutter-md animate-surface-enter">
            <div className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col items-center justify-center">
              <img
                src={gwenAvatar}
                alt="Gwen AI orbital avatar"
                className="w-48 h-48 rounded-full"
              />
            </div>
            <div className="grid grid-cols-3 gap-gutter-sm text-center">
              <div className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-3 flex flex-col gap-gutter-xs">
                <span className="font-title text-title-md text-light-on-surface tabular-nums">
                  {repoCount}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  GitHub Repos
                </span>
              </div>
              <div className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-3 flex flex-col gap-gutter-xs">
                <span className="font-title text-title-md text-light-on-surface tabular-nums">
                  {projectCount}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Featured
                </span>
              </div>
              <div className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-3 flex flex-col gap-gutter-xs">
                <span className="font-title text-title-md text-light-tertiary tabular-nums">
                  {ghStatus}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  GitHub API
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Live Prompt Launcher + Featured Projects / Scope (5/7 Split) */}
        <section
          id="preview-section"
          className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start pt-4 border-t border-light-outline-variant"
        >
          {/* Left (5 cols): Sample Prompt Launcher */}
          <div className="lg:col-span-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-3">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Sample Prompt
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container">
                <span className="font-label text-label-sm">Live RAG Query</span>
              </span>
            </div>

            <p className="font-title text-title-md text-light-on-surface text-pretty">
              {activeSample.q}
            </p>

            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {activeSample.description}
            </p>

            <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
              <span className="font-mono text-mono-sm text-light-tertiary">
                Runs on live backend
              </span>
              <button
                type="button"
                onClick={() => onAskInWorkspace(activeSample.prompt)}
                className="inline-flex items-center gap-1 text-light-primary hover:underline font-label text-label-md"
              >
                <span>Ask Gwen in Workspace</span>
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>

          {/* Right (7 cols): Featured Projects from Server (or 4 Knowledge Pillars) */}
          <div id="scope-section" className="lg:col-span-7 flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                {liveProfile?.featured_projects?.length
                  ? 'Featured engineering & research'
                  : 'Four verified source pillars, zero guesswork'}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Gwen does not accept external uploads or give generic advice—it exists solely to
                represent Shivam’s work accurately.
              </p>
            </div>

            {liveProfile?.featured_projects?.length ? (
              <ProjectBubbles projects={liveProfile.featured_projects} />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-stretch">
                <article className="h-full rounded-md bg-light-surface-container-low border border-light-outline-variant p-5 flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-md text-light-on-surface">
                    Personal Knowledge Base
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                    Education, technical skills, location, and role availability.
                  </p>
                </article>
                <article className="h-full rounded-md bg-light-surface-container-low border border-light-outline-variant p-5 flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-md text-light-on-surface">
                    Live Public GitHub
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                    Real-time repository names, languages, star counts, and summaries.
                  </p>
                </article>
                <article className="h-full rounded-md bg-light-surface-container-low border border-light-outline-variant p-5 flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-md text-light-on-surface">
                    Custom Model Engineering
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                    Portfolio write-ups covering computer vision, Transformers, and production RAG.
                  </p>
                </article>
                <article className="h-full rounded-md bg-light-surface-container-low border border-light-outline-variant p-5 flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-md text-light-on-surface">
                    RL / MARL &amp; PhD Plans
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                    OrchestratorFlow research findings and multi-agent coordination benchmarks.
                  </p>
                </article>
              </div>
            )}
          </div>
        </section>

        {/* Live Public GitHub Repositories fetched from backend */}
        {liveProfile?.github?.repos?.length > 0 && (
          <section className="flex flex-col gap-gutter-md pt-4 border-t border-light-outline-variant">
            <div className="flex flex-wrap items-end justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-lg text-light-on-surface">
                  Live GitHub repositories
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Fetched directly from github.com/{liveProfile.github.username || 'shivamprasad1001'}.
                </p>
              </div>
              <a
                href={liveProfile.links?.github || `https://github.com/${liveProfile.github.username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline"
              >
                <span>View all on GitHub</span>
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  open_in_new
                </span>
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
              {liveProfile.github.repos.slice(0, 6).map((repo) => (
                <article
                  key={repo.name}
                  className="h-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col justify-between gap-gutter-sm hover:border-light-primary hover:bg-light-surface-container-low hover:-translate-y-0.5 transition-all duration-state-change ease-state-change animate-surface-enter"
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-start justify-between gap-2">
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-mono-md text-light-primary hover:underline break-all"
                      >
                        {repo.name}
                      </a>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-light-surface-container border border-light-outline-variant font-mono text-mono-sm text-light-tertiary tabular-nums shrink-0">
                        ★ {repo.stars ?? 0}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2 text-pretty">
                      {repo.description || 'Public repository on GitHub.'}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-light-on-surface-variant">
                      <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
                      <span>{repo.language || 'Code'}</span>
                    </span>
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-label text-label-sm text-light-tertiary hover:underline"
                    >
                      <span>View Repo</span>
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        open_in_new
                      </span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-light-outline-variant px-6 py-6 bg-light-surface-container-low">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-gutter-md">
          <span className="font-body text-body-sm text-light-on-surface-variant">
            {liveProfile?.owner || 'Shivam Prasad'} ·{' '}
            {liveProfile?.location || 'Ghaziabad, Delhi NCR'}
          </span>
          <span className="font-mono text-mono-sm text-light-tertiary">
            Strictly grounded · Cite-first architecture
          </span>
        </div>
      </footer>
      </div>
    </div>
  );
}
