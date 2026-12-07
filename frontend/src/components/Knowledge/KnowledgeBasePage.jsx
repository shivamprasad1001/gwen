import React, { useState, useMemo } from 'react';
import WorkspaceHeader from '../Shell/WorkspaceHeader';

export default function KnowledgeBasePage({
  onNavigate,
  liveProfile = null,
  profileLoading = false,
  profileError = null,
  onSyncGithub,
  isSyncing = false,
  statusText = 'Connecting...',
}) {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const sources = useMemo(() => {
    if (!liveProfile) return [];
    const list = [];

    const ghRepos = liveProfile.github?.repos || [];
    const username = liveProfile.github?.username || 'shivam';
    ghRepos.forEach((repo, idx) => {
      list.push({
        id: `gh-${repo.name || idx}`,
        category: 'github',
        title: `${username}/${repo.name}`,
        isMonoTitle: true,
        subtitle: `Live GitHub · ${repo.language || 'Code'}`,
        metricRight: `${repo.stars ?? 0} stars`,
        summary: repo.description || 'Public GitHub repository indexed for live Q&A.',
        footerLeft: repo.updated_at ? `Updated ${repo.updated_at.slice(0, 10)}` : 'Live GitHub',
        chunkCountLabel: 'Live Repo',
        url: repo.url,
        chunks: [
          {
            id: `github_api · ${repo.language || 'repo'}`,
            file: 'github_metadata.json',
            text: repo.description || `${username}/${repo.name} (${repo.stars ?? 0} stars)`,
          },
        ],
      });
    });

    const featured = liveProfile.featured_projects || [];
    featured.forEach((proj, idx) => {
      list.push({
        id: `proj-${idx}`,
        category: 'research',
        title: proj.name,
        isMonoTitle: false,
        subtitle: `Featured Project · ${proj.tag || 'Portfolio'}`,
        metricRight: proj.tag || 'Verified',
        summary: proj.summary,
        footerLeft: 'Portfolio & Knowledge Base',
        chunkCountLabel: 'Indexed',
        url: proj.github_url || null,
        liveUrl: proj.live_url || null,
        chunks: [
          {
            id: `project_${idx + 1}`,
            file: 'projects.md',
            text: proj.summary,
          },
        ],
      });
    });

    list.push({
      id: 'personal-profile',
      category: 'personal',
      title: `${liveProfile.owner || 'Shivam Prasad'} — Profile & Availability`,
      isMonoTitle: false,
      subtitle: 'Personal KB · Live Profile',
      metricRight: 'Active',
      summary: `${liveProfile.role || ''} · ${liveProfile.location || ''} · ${liveProfile.availability || ''}`,
      footerLeft: liveProfile.location || 'India',
      chunkCountLabel: 'Profile',
      chunks: [
        {
          id: 'profile_live',
          file: '/api/profile/live',
          text: `${liveProfile.owner}: ${liveProfile.role}. Location: ${liveProfile.location}. Availability: ${liveProfile.availability}.`,
        },
      ],
    });

    return list;
  }, [liveProfile]);

  const filteredSources = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sources.filter((s) => {
      const matchCat = category === 'all' || s.category === category;
      const matchText =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        (s.summary || '').toLowerCase().includes(q);
      return matchCat && matchText;
    });
  }, [sources, category, query]);

  const selectedSource =
    sources.find((s) => s.id === selectedId) || filteredSources[0] || sources[0] || null;

  const ghCount = liveProfile?.github?.repos?.length || 0;
  const projectCount = liveProfile?.featured_projects?.length || 0;
  const totalStars = useMemo(() => {
    const ghRepos = liveProfile?.github?.repos || [];
    return ghRepos.reduce((acc, r) => acc + (r.stars || 0), 0);
  }, [liveProfile]);

  const syncButton = (
    <button
      type="button"
      onClick={onSyncGithub}
      disabled={isSyncing}
      className="inline-flex items-center justify-center gap-gutter-xs px-3.5 py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-[0.98] transition-colors transition-transform duration-state-change ease-state-change disabled:opacity-60"
    >
      <span
        className={`material-symbols-outlined text-title-sm ${isSyncing ? 'animate-spin' : ''}`}
        aria-hidden="true"
      >
        sync
      </span>
      <span className="font-label text-label-md">
        {isSyncing ? 'Syncing...' : 'Sync GitHub'}
      </span>
    </button>
  );

  return (
    <div className="h-[100dvh] overflow-hidden flex flex-col bg-light-surface text-light-on-surface font-body">
      <WorkspaceHeader
        activeView="knowledge"
        onNavigate={onNavigate}
        statusText={statusText}
        statusOk={Boolean(liveProfile)}
        actionButton={syncButton}
      />

      <main className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-gutter-md">
        {/* Page Title & Summary Metrics */}
        <section className="shrink-0 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <div>
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                Indexed Knowledge Base
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Live sources retrieved from the backend profile and GitHub integration.
              </p>
            </div>
            <span className="font-mono text-mono-sm text-light-tertiary tabular-nums">
              Embedding: {liveProfile?.active_models?.embed || '—'}
            </span>
          </div>

          {/* 3-Column Metrics Row (compact on mobile) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-gutter-md items-stretch">
            <div className="h-full rounded-md bg-light-surface-container-low border border-light-outline-variant p-3 sm:p-4 flex flex-col gap-0.5 sm:gap-gutter-xs">
              <span className="font-label text-label-sm sm:text-label-md text-light-on-surface-variant">
                Live sources
              </span>
              <span className="font-headline text-title-lg sm:text-headline-md text-light-on-surface tabular-nums">
                {sources.length} sources
              </span>
              <span className="font-body text-[11px] sm:text-body-sm text-light-on-surface-variant">
                {ghCount} GitHub · {projectCount} Featured · 1 Profile
              </span>
            </div>
            <div className="h-full rounded-md bg-light-surface-container-low border border-light-outline-variant p-3 sm:p-4 flex flex-col gap-0.5 sm:gap-gutter-xs">
              <span className="font-label text-label-sm sm:text-label-md text-light-on-surface-variant">
                Public stars
              </span>
              <span className="font-headline text-title-lg sm:text-headline-md text-light-on-surface tabular-nums">
                {totalStars} stars
              </span>
              <span className="font-body text-[11px] sm:text-body-sm text-light-on-surface-variant">
                {liveProfile?.github?.live ? 'Live GitHub REST API' : 'Awaiting GitHub sync'}
              </span>
            </div>
            <div className="col-span-2 sm:col-span-1 h-full rounded-md bg-light-surface-container-low border border-light-outline-variant p-3 sm:p-4 flex flex-col gap-0.5 sm:gap-gutter-xs">
              <span className="font-label text-label-sm sm:text-label-md text-light-on-surface-variant">
                Active generator
              </span>
              <span className="font-headline text-title-md sm:text-headline-md text-light-on-surface truncate">
                {liveProfile?.active_models?.primary || '—'}
              </span>
              <span className="font-body text-[11px] sm:text-body-sm text-light-on-surface-variant truncate">
                Fallback: {liveProfile?.active_models?.fallback || '—'}
              </span>
            </div>
          </div>
        </section>

        {/* Filter & Search Controls */}
        <section className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-gutter-md pt-1">
          <div
            className="flex flex-nowrap overflow-x-auto scrollbar-none sm:flex-wrap items-center gap-2 sm:gap-gutter-xs pb-0.5 sm:pb-0"
            role="group"
            aria-label="Filter knowledge sources"
          >
            {[
              { id: 'all', label: `All (${sources.length})` },
              { id: 'github', label: 'GitHub Repos' },
              { id: 'research', label: 'Research & Projects' },
              { id: 'personal', label: 'Personal KB' },
            ].map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(tab.id)}
                  className={
                    active
                      ? 'shrink-0 whitespace-nowrap inline-flex items-center gap-gutter-xs px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant hover:bg-light-surface-container-high transition-colors duration-state-change ease-state-change'
                      : 'shrink-0 whitespace-nowrap inline-flex items-center gap-gutter-xs px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change'
                  }
                >
                  <span className="font-label text-label-sm sm:text-label-md">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <label className="w-full sm:w-80">
            <span className="sr-only">Search knowledge base sources</span>
            <div className="relative flex items-center">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3 pointer-events-none"
              >
                search
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search repos, papers, or skills..."
                className="w-full rounded bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-3.5 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors duration-state-change ease-state-change"
              />
            </div>
          </label>
        </section>

        {/* Loading / Error / Catalog */}
        {profileLoading && !liveProfile ? (
          <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-8 text-center">
            <p className="font-body text-body-md text-light-on-surface-variant">
              Fetching live knowledge sources from server...
            </p>
          </div>
        ) : profileError && !liveProfile ? (
          <div className="rounded-md bg-light-error-container border border-light-error p-6 flex flex-wrap items-center justify-between gap-gutter-md">
            <p className="font-body text-body-md text-light-on-error-container">
              Could not load live sources from `/api/profile/live`.
            </p>
            <button
              type="button"
              onClick={onSyncGithub}
              className="px-4 py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-md"
            >
              Retry Sync
            </button>
          </div>
        ) : (
          <div className="lg:flex-1 lg:min-h-0 lg:overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-lg items-stretch pb-4 lg:pb-0">
            {/* Left (8 cols): Source Catalog Grid */}
            <section
              aria-label="Knowledge source catalog"
              className="lg:col-span-8 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:pr-1 grid grid-cols-1 md:grid-cols-2 gap-gutter-md auto-rows-max"
            >
              {filteredSources.map((src) => {
                const isSelected = selectedSource?.id === src.id;
                return (
                  <article
                    key={src.id}
                    tabIndex={0}
                    role="button"
                    onClick={() => setSelectedId(src.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(src.id);
                      }
                    }}
                    className={
                      isSelected
                        ? 'h-full rounded-md bg-light-surface-container border border-light-primary p-5 flex flex-col justify-between gap-gutter-md cursor-pointer transition-all duration-state-change ease-state-change animate-surface-enter'
                        : 'h-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col justify-between gap-gutter-md cursor-pointer hover:border-light-primary hover:-translate-y-0.5 transition-all duration-state-change ease-state-change animate-surface-enter'
                    }
                  >
                    <div className="flex flex-col gap-gutter-sm">
                      <header className="flex items-start justify-between gap-gutter-sm">
                        <div className="min-w-0">
                          <h2
                            className={`${
                              src.isMonoTitle
                                ? 'font-mono text-mono-md'
                                : 'font-title text-title-md'
                            } text-light-on-surface break-words`}
                          >
                            {src.title}
                          </h2>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            {src.subtitle}
                          </p>
                        </div>
                        <span className="font-mono text-mono-sm text-light-tertiary tabular-nums shrink-0">
                          {src.metricRight}
                        </span>
                      </header>
                      <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                        {src.summary}
                      </p>
                    </div>
                    <footer className="pt-3 border-t border-light-outline-variant flex items-center justify-between">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {src.footerLeft}
                      </span>
                      <span className="font-label text-label-sm text-light-tertiary">Active</span>
                    </footer>
                  </article>
                );
              })}
            </section>

            {/* Right (4 cols): Selected Source Chunk Previewer */}
            <aside
              aria-label="Selected source chunk preview"
              className="lg:col-span-4 lg:h-full lg:min-h-0 lg:overflow-y-auto rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-gutter-md"
            >
              {selectedSource ? (
                <>
                  <div className="flex items-start justify-between gap-gutter-sm border-b border-light-outline-variant pb-4">
                    <div className="min-w-0">
                      <span className="font-label text-label-sm text-light-tertiary">
                        Source Preview
                      </span>
                      <h2 className="font-headline text-headline-md text-light-on-surface break-words">
                        {selectedSource.title}
                      </h2>
                    </div>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                      {selectedSource.chunkCountLabel}
                    </span>
                  </div>

                  <div className="flex flex-col gap-gutter-sm">
                    {selectedSource.chunks.map((ch) => (
                      <div
                        key={ch.id}
                        className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-gutter-xs animate-surface-enter"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-mono-sm text-light-tertiary tabular-nums">
                            {ch.id}
                          </span>
                          <span className="font-label text-label-sm text-light-on-surface-variant">
                            {ch.file}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface text-pretty">
                          {ch.text}
                        </p>
                      </div>
                    ))}
                  </div>

                  {(selectedSource.url || selectedSource.liveUrl) && (
                    <div className="flex flex-wrap gap-gutter-sm">
                      {selectedSource.url && (
                        <a
                          href={selectedSource.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-primary hover:bg-light-surface-container font-label text-label-md transition-colors"
                        >
                          <span>GitHub</span>
                          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                            open_in_new
                          </span>
                        </a>
                      )}
                      {selectedSource.liveUrl && (
                        <a
                          href={selectedSource.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors"
                        >
                          <span>Live Demo</span>
                          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                            open_in_new
                          </span>
                        </a>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Select a source to inspect its metadata.
                </p>
              )}
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
