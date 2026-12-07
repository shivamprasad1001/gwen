import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  ExternalLink,
  FileText,
  GitBranch,
  GraduationCap,
  MapPin,
  Star,
} from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import { fetchLiveProfile } from '../../api/client';

const FALLBACK_PROFILE = {
  owner: 'Shivam Prasad',
  role: 'AI/ML Engineer · RL/MARL Researcher',
  location: 'Ghaziabad, Delhi NCR',
  availability: 'Available immediately',
  links: {
    portfolio: 'https://shivamprasad1001.in',
    agency: 'https://trivilabs.in',
    github: 'https://github.com/shivamprasad1001',
    resume: '/resume.pdf',
  },
  github: { username: 'shivamprasad1001', live: false, repos: [] },
  featured_projects: [
    {
      name: 'OrchestratorFlow',
      tag: 'NGAISL2026 · 88% Success',
      summary: '5-agent code generation & review-test-correction pipeline (40-page B.Tech thesis).',
    },
    {
      name: 'Gwen AI',
      tag: 'Production · Hybrid RAG',
      summary: 'Streaming assistant with Pinecone + BM25, live GitHub/portfolio tools & InfoCite.',
    },
    {
      name: 'Cooperative Multi-Agent Debate',
      tag: 'In Progress · PPO / MARL',
      summary: 'Adversarial multi-agent debate framework using PPO for PhD applications.',
    },
    {
      name: 'Textile Defect Detection',
      tag: 'NITRA 2026 · 94% Acc',
      summary: 'ResNet-50 + Grad-CAM visual explanation pipeline on AITEX dataset.',
    },
  ],
};

const STACK_TAGS = ['Python', 'PyTorch', 'FastAPI', 'React', 'RL / MARL', 'RAG', 'Pinecone', 'MongoDB', 'Docker'];

const DossierPanel = ({ onAskAgent }) => {
  const [profile, setProfile] = useState(FALLBACK_PROFILE);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    let active = true;
    fetchLiveProfile()
      .then((data) => {
        if (active && data?.owner) {
          setProfile((prev) => ({ ...prev, ...data }));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <aside className="h-full flex flex-col border-r border-pro-border bg-pro-base overflow-hidden">
      {/* Identity */}
      <div className="p-4 border-b border-pro-border space-y-3">
        <div>
          <h2 className="text-base font-semibold text-pro-text-primary tracking-[-0.02em]">
            {profile.owner}
          </h2>
          <p className="text-xs text-pro-text-secondary mt-0.5">
            {profile.role}
          </p>
        </div>

        <div className="flex flex-col gap-1 text-xs text-pro-text-secondary">
          <div className="flex items-center gap-2">
            <MapPin size={14} strokeWidth={1.75} className="text-pro-text-secondary flex-shrink-0" />
            <span>{profile.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Briefcase size={14} strokeWidth={1.75} className="text-pro-text-secondary flex-shrink-0" />
            <span className="text-pro-ok">Open to AI/ML Engineer &amp; Research roles</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <a
            href={profile.links?.portfolio}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-pro-surface hover:bg-pro-elevated text-pro-accent-text border border-pro-border transition-colors"
          >
            Portfolio <ExternalLink size={12} strokeWidth={1.75} />
          </a>
          <a
            href={profile.links?.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-pro-surface hover:bg-pro-elevated text-pro-text-primary border border-pro-border transition-colors"
          >
            <GitBranch size={12} strokeWidth={1.75} className="text-pro-text-secondary" />
            GitHub
          </a>
          <a
            href={profile.links?.resume || '/resume.pdf'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-pro-accent text-white hover:bg-blue-600 transition-colors"
          >
            <FileText size={12} strokeWidth={1.75} />
            Resume
          </a>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-4 py-2 flex gap-1 border-b border-pro-border bg-pro-surface">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'github', label: `GitHub${profile.github?.repos?.length ? ` (${profile.github.repos.length})` : ''}` },
          { id: 'projects', label: 'Projects' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={twMerge(
              'px-2.5 py-1 rounded-md text-xs font-medium transition-colors',
              tab === t.id
                ? 'bg-pro-accent text-white'
                : 'text-pro-text-secondary hover:text-pro-text-primary hover:bg-pro-elevated'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {tab === 'overview' && (
          <>
            <div className="p-3 rounded-md bg-pro-surface border border-pro-border space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-pro-text-primary">
                <GraduationCap size={16} strokeWidth={1.75} className="text-pro-text-secondary" />
                Education &amp; Research
              </div>
              <p className="text-xs text-pro-text-secondary leading-relaxed">
                B.Tech CS (AI &amp; ML), NITRA Technical Campus (2026). Published{' '}
                <span className="text-pro-text-primary font-medium">OrchestratorFlow</span> at NGAISL2026. Targeting direct BTech to PhD in RL/MARL.
              </p>
              <button
                type="button"
                onClick={() => onAskAgent?.('Tell me about Shivam’s RL/MARL research and PhD roadmap')}
                className="text-xs font-medium text-pro-accent-text hover:underline"
              >
                Ask about research →
              </button>
            </div>

            <div className="p-3 rounded-md bg-pro-surface border border-pro-border space-y-2">
              <div className="text-xs font-semibold text-pro-text-primary">
                Technical Stack
              </div>
              <div className="flex flex-wrap gap-1.5">
                {STACK_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onAskAgent?.(`What experience does Shivam have with ${tag}?`)}
                    className="px-2 py-0.5 rounded-sm text-[11px] font-mono bg-pro-elevated text-pro-text-secondary border border-pro-border hover:border-zinc-600 hover:text-pro-text-primary transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-md bg-pro-surface border border-pro-border space-y-1.5">
              <div className="text-xs font-semibold text-pro-text-primary">
                Recent Experience
              </div>
              <p className="text-xs text-pro-text-secondary leading-relaxed">
                AI/ML Engineer Trainee at Campaigning Source Pvt. Ltd. (Sep 2025 – Jan 2026, Grade A). Co-founder at TriviLabs.
              </p>
              <button
                type="button"
                onClick={() => onAskAgent?.('Summarize Shivam’s work experience')}
                className="text-xs font-medium text-pro-accent-text hover:underline"
              >
                Ask about experience →
              </button>
            </div>
          </>
        )}

        {tab === 'github' && (
          <div className="space-y-2">
            {loading ? (
              <div className="space-y-2" aria-label="Loading GitHub repositories">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="p-3 rounded-md bg-pro-surface border border-pro-border space-y-2">
                    <div className="h-3 w-1/2 rounded-sm bg-pro-elevated animate-pulse" />
                    <div className="h-3 w-4/5 rounded-sm bg-pro-elevated animate-pulse" />
                  </div>
                ))}
              </div>
            ) : profile.github?.repos?.length > 0 ? (
              profile.github.repos.map((repo) => (
                <button
                  key={repo.name}
                  type="button"
                  onClick={() =>
                    onAskAgent?.(
                      `Inspect Shivam's GitHub repository "${repo.name}" and explain what it does.`
                    )
                  }
                  className="w-full text-left p-3 rounded-md bg-pro-surface border border-pro-border hover:bg-pro-elevated hover:border-zinc-700 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-pro-text-primary font-mono truncate">
                      {repo.name}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono tabular-nums text-pro-text-secondary flex-shrink-0">
                      <Star size={12} strokeWidth={1.75} className="text-pro-text-secondary" />
                      {repo.stars}
                    </span>
                  </div>
                  {repo.description && (
                    <p className="text-xs text-pro-text-secondary mt-1 line-clamp-2">
                      {repo.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between gap-2 mt-2 text-[11px] font-mono text-pro-text-muted">
                    <span>{repo.language || 'Code'}</span>
                    <span className="text-pro-accent-text">Inspect →</span>
                  </div>
                </button>
              ))
            ) : (
              <div className="p-3 rounded-md bg-pro-surface border border-pro-border text-xs text-pro-text-secondary space-y-2">
                <p>GitHub repositories could not be loaded right now.</p>
                <button
                  type="button"
                  onClick={() => onAskAgent?.("List Shivam's latest public GitHub repositories")}
                  className="px-2.5 py-1 rounded-md bg-pro-accent text-white text-xs font-medium"
                >
                  Fetch via chat
                </button>
              </div>
            )}
          </div>
        )}

        {tab === 'projects' && (
          <div className="space-y-2">
            {profile.featured_projects.map((proj) => (
              <button
                key={proj.name}
                type="button"
                onClick={() => onAskAgent?.(`Tell me in detail about ${proj.name}`)}
                className="w-full text-left p-3 rounded-md bg-pro-surface border border-pro-border hover:bg-pro-elevated hover:border-zinc-700 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-pro-text-primary">
                    {proj.name}
                  </span>
                </div>
                <span className="inline-block mt-1 font-mono text-[11px] text-pro-accent-text">
                  {proj.tag}
                </span>
                <p className="text-xs text-pro-text-secondary mt-1 leading-relaxed">
                  {proj.summary}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};

export default DossierPanel;
