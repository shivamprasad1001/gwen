import React, { useState, useEffect, useCallback } from 'react';
import {
  ExternalLink,
  FileText,
  GitBranch,
  MapPin,
  Star,
} from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import { fetchLiveProfile } from '../../api/client';

const FALLBACK_PROFILE = {
  owner: 'Shivam Prasad',
  role: 'AI/ML Engineer · RL/MARL Researcher',
  location: 'Ghaziabad, Delhi NCR',
  availability: 'Open to AI/ML Engineer & Research roles',
  links: {
    portfolio: 'https://shivamprasad1001.in',
    github: 'https://github.com/shivamprasad1001',
    resume: '/resume.pdf',
  },
  github: { username: 'shivamprasad1001', live: false, repos: [] },
  featured_projects: [
    {
      name: 'OrchestratorFlow',
      tag: '88% pass rate',
      summary: '5-agent code generation & test-repair loop (NGAISL2026)',
    },
    {
      name: 'Gwen AI',
      tag: '97.5% hit rate',
      summary: 'Streaming hybrid RAG assistant with live GitHub tools',
    },
    {
      name: 'Multi-Agent Debate',
      tag: 'PPO / MARL',
      summary: 'Adversarial multi-agent reasoning framework (In Progress)',
    },
    {
      name: 'Textile Defect Detection',
      tag: '94% accuracy',
      summary: 'ResNet-50 + Grad-CAM defect classifier (NITRA 2026)',
    },
  ],
};

const LANG_DOT_COLOR = {
  Python: 'bg-blue-400',
  JavaScript: 'bg-amber-400',
  TypeScript: 'bg-sky-400',
  HTML: 'bg-orange-400',
  CSS: 'bg-indigo-400',
};

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'github', label: 'GitHub' },
  { id: 'projects', label: 'Projects' },
];

const formatUpdatedDate = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const DossierPanel = ({ onAskAgent }) => {
  const [profile, setProfile] = useState(FALLBACK_PROFILE);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [tab, setTab] = useState('overview');

  const loadProfile = useCallback(() => {
    setLoading(true);
    setFetchError(false);
    fetchLiveProfile()
      .then((data) => {
        if (data?.owner) {
          setProfile((prev) => ({ ...prev, ...data }));
        }
      })
      .catch(() => {
        setFetchError(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleTabKeyDown = (e, idx) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setTab(TABS[(idx + 1) % TABS.length].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setTab(TABS[(idx - 1 + TABS.length) % TABS.length].id);
    }
  };

  const repos = profile.github?.repos || [];

  return (
    <aside className="h-full flex flex-col border-r border-pro-border bg-pro-base overflow-hidden">
      {/* 1. Identity -> Availability -> Location -> Primary Actions */}
      <div className="p-4 border-b border-pro-border space-y-2">
        <div>
          <h2 className="text-md font-semibold text-pro-text-primary">
            {profile.owner}
          </h2>
          <p className="text-sm text-pro-text-secondary">
            {profile.role}
          </p>
        </div>

        <div className="space-y-1 text-xs text-pro-text-secondary pt-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-pro-ok flex-shrink-0" aria-hidden="true" />
            <span className="text-pro-ok font-medium">Open to roles</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin size={14} strokeWidth={1.75} className="text-pro-text-secondary flex-shrink-0" />
            <span>{profile.location}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <a
            href={profile.links?.resume || '/resume.pdf'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-pro-accent text-white hover:bg-blue-600 active:bg-blue-700 transition-colors"
          >
            <FileText size={14} strokeWidth={1.75} />
            Resume
          </a>
          <a
            href={profile.links?.portfolio}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-pro-text-secondary hover:text-pro-text-primary hover:bg-pro-elevated border border-pro-border transition-colors"
          >
            Portfolio
            <ExternalLink size={12} strokeWidth={1.75} />
          </a>
          <a
            href={profile.links?.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-pro-text-secondary hover:text-pro-text-primary hover:bg-pro-elevated border border-pro-border transition-colors"
          >
            <GitBranch size={12} strokeWidth={1.75} />
            GitHub
          </a>
        </div>
      </div>

      {/* 2. Accessible 32px Tablist with Underline */}
      <div
        role="tablist"
        aria-label="Candidate dossier sections"
        className="px-4 h-8 flex items-stretch gap-4 border-b border-pro-border bg-pro-surface"
      >
        {TABS.map((t, idx) => {
          const selected = tab === t.id;
          const label =
            t.id === 'github' && repos.length > 0
              ? `${t.label} (${repos.length})`
              : t.label;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => setTab(t.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={twMerge(
                'h-full inline-flex items-center text-xs font-medium border-b-2 transition-colors',
                selected
                  ? 'border-pro-accent text-pro-text-primary'
                  : 'border-transparent text-pro-text-secondary hover:text-pro-text-primary'
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* 3. Dense Scannable List */}
      <div className="flex-1 overflow-y-auto divide-y divide-pro-border">
        {tab === 'overview' && (
          <>
            <div className="p-4 space-y-2">
              <div className="text-xs font-mono uppercase tracking-wider text-pro-text-muted">
                Flagship Projects
              </div>
              <div className="divide-y divide-pro-border border border-pro-border rounded-lg bg-pro-surface overflow-hidden">
                {profile.featured_projects.map((proj) => (
                  <button
                    key={proj.name}
                    type="button"
                    onClick={() => onAskAgent?.(`Tell me in detail about ${proj.name}`)}
                    className="w-full text-left px-3 py-2.5 hover:bg-pro-elevated active:bg-pro-base transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-pro-text-primary truncate">
                        {proj.name}
                      </span>
                      <span className="font-mono text-xs text-pro-accent-text flex-shrink-0">
                        {proj.tag}
                      </span>
                    </div>
                    <p className="text-xs text-pro-text-secondary truncate mt-0.5">
                      {proj.summary}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-pro-text-muted">
                  Recent Experience
                </span>
                <button
                  type="button"
                  onClick={() => onAskAgent?.('Summarize Shivam’s work experience and education')}
                  className="text-xs text-pro-accent-text hover:underline"
                >
                  Ask Gwen
                </button>
              </div>
              <p className="text-sm text-pro-text-secondary">
                AI/ML Engineer Trainee, Campaigning Source (Grade A). B.Tech CS AI/ML, 2026. Co-founder, TriviLabs.
              </p>
            </div>
          </>
        )}

        {tab === 'github' && (
          <div className="p-4">
            {loading ? (
              <div className="space-y-2" aria-label="Loading GitHub repositories">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="p-3 rounded-lg bg-pro-surface border border-pro-border space-y-2">
                    <div className="h-3.5 w-1/2 rounded-sm bg-pro-elevated animate-pulse" />
                    <div className="h-3 w-3/4 rounded-sm bg-pro-elevated animate-pulse" />
                  </div>
                ))}
              </div>
            ) : fetchError ? (
              <div className="p-3 rounded-lg border border-pro-border bg-pro-surface space-y-2">
                <p className="text-sm text-pro-error">Failed to load GitHub repositories.</p>
                <button
                  type="button"
                  onClick={loadProfile}
                  className="px-3 py-1 rounded-md border border-pro-border bg-pro-elevated text-xs text-pro-text-primary hover:border-pro-border-strong transition-colors"
                >
                  Retry
                </button>
              </div>
            ) : repos.length === 0 ? (
              <div className="p-3 rounded-lg border border-pro-border bg-pro-surface space-y-2">
                <p className="text-sm text-pro-text-secondary">No public repositories returned.</p>
                <button
                  type="button"
                  onClick={() => onAskAgent?.("List Shivam's latest public GitHub repositories")}
                  className="px-3 py-1 rounded-md bg-pro-accent text-white text-xs font-medium hover:bg-blue-600"
                >
                  Query via Gwen
                </button>
              </div>
            ) : (
              <div className="divide-y divide-pro-border border border-pro-border rounded-lg bg-pro-surface overflow-hidden">
                {repos.map((repo) => (
                  <button
                    key={repo.name}
                    type="button"
                    onClick={() =>
                      onAskAgent?.(
                        `Inspect Shivam's GitHub repository "${repo.name}" and explain what it does.`
                      )
                    }
                    className="w-full text-left px-3 py-2.5 hover:bg-pro-elevated active:bg-pro-base transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-pro-text-primary font-mono truncate">
                        {repo.name}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-pro-text-secondary flex-shrink-0">
                        <Star size={12} strokeWidth={1.75} className="text-pro-text-secondary" />
                        {repo.stars}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs font-mono text-pro-text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className={twMerge(
                            'w-2 h-2 rounded-full',
                            LANG_DOT_COLOR[repo.language] || 'bg-pro-text-muted'
                          )}
                          aria-hidden="true"
                        />
                        {repo.language || 'Code'}
                      </span>
                      {repo.updated_at && (
                        <span>Updated {formatUpdatedDate(repo.updated_at)}</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'projects' && (
          <div className="p-4">
            <div className="divide-y divide-pro-border border border-pro-border rounded-lg bg-pro-surface overflow-hidden">
              {profile.featured_projects.map((proj) => (
                <button
                  key={proj.name}
                  type="button"
                  onClick={() => onAskAgent?.(`Tell me in detail about ${proj.name}`)}
                  className="w-full text-left px-3 py-2.5 hover:bg-pro-elevated active:bg-pro-base transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-pro-text-primary">
                      {proj.name}
                    </span>
                    <span className="font-mono text-xs text-pro-accent-text">
                      {proj.tag}
                    </span>
                  </div>
                  <p className="text-xs text-pro-text-secondary mt-1">
                    {proj.summary}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default DossierPanel;
