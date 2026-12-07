import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Cpu,
  ExternalLink,
  FileText,
  GitBranch,
  GraduationCap,
  MapPin,
  Sparkles,
  Star,
} from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import { fetchLiveProfile } from '../../api/client';

const FALLBACK_PROFILE = {
  owner: 'Shivam Prasad',
  role: 'AI/ML Engineer · Co-founder @ TriviLabs · RL/MARL Researcher',
  location: 'Ghaziabad, Delhi NCR, India',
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
      summary: '5-agent code generation & review-test-correction system with 40-page B.Tech thesis.',
    },
    {
      name: 'Gwen AI',
      tag: 'Production · Hybrid RAG',
      summary: 'Streaming digital twin with Pinecone + BM25, native GitHub/portfolio tools & InfoCite.',
    },
    {
      name: 'Cooperative Multi-Agent Debate',
      tag: 'In Progress · PPO / MARL',
      summary: 'Adversarial multi-agent debate framework using PPO for PhD research portfolio.',
    },
    {
      name: 'Textile Defect Detection',
      tag: 'NITRA 2026 · 94% Acc',
      summary: 'ResNet-50 + Grad-CAM visual explanation pipeline trained on AITEX dataset.',
    },
  ],
};

const STACK_TAGS = ['Python', 'PyTorch', 'FastAPI', 'React', 'RL / MARL', 'RAG', 'Pinecone', 'MongoDB', 'Docker', 'n8n'];

const DossierPanel = ({ onAskAgent }) => {
  const [profile, setProfile] = useState(FALLBACK_PROFILE);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    let active = true;
    fetchLiveProfile()
      .then((data) => {
        if (active && data?.owner) {
          setProfile((prev) => ({ ...prev, ...data }));
        }
      })
      .catch(() => {
        // Keep fallback profile offline
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <aside className="h-full flex flex-col border-r border-pro-border bg-pro-sidebar/90 backdrop-blur-xl overflow-hidden">
      {/* Identity Header */}
      <div className="p-5 border-b border-pro-border">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-pro-accent-soft text-pro-cyan border border-pro-cyan/25 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-pro-cyan animate-pulse" />
              Twin Context Active
            </div>
            <h2 className="text-lg font-semibold text-pro-text-primary tracking-tight">
              {profile.owner}
            </h2>
            <p className="text-xs text-pro-text-secondary mt-0.5 leading-relaxed">
              {profile.role}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 mt-3 text-[11px] text-pro-text-muted">
          <span className="inline-flex items-center gap-1">
            <MapPin size={12} className="text-pro-cyan" />
            {profile.location}
          </span>
          <span className="inline-flex items-center gap-1 text-emerald-400">
            <Briefcase size={12} />
            Open to AI/ML roles
          </span>
        </div>

        {/* Action Links */}
        <div className="flex flex-wrap gap-2 mt-3.5">
          <a
            href={profile.links?.portfolio}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[11px] font-medium bg-pro-elevated hover:bg-white/10 text-pro-text-primary border border-pro-border transition-colors"
          >
            Portfolio <ExternalLink size={10} />
          </a>
          <a
            href={profile.links?.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[11px] font-medium bg-pro-elevated hover:bg-white/10 text-pro-text-primary border border-pro-border transition-colors"
          >
            <GitBranch size={11} /> GitHub
          </a>
          <a
            href={profile.links?.resume || '/resume.pdf'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[11px] font-medium bg-pro-accent-soft hover:bg-pro-accent/25 text-indigo-300 border border-pro-accent/30 transition-colors"
          >
            <FileText size={11} /> Resume
          </a>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-4 pt-3 pb-2 flex gap-1.5 border-b border-pro-border">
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
              'px-3 py-1.5 rounded-sm text-xs font-medium transition-all',
              tab === t.id
                ? 'bg-pro-accent text-white shadow-glow-indigo'
                : 'text-pro-text-secondary hover:text-pro-text-primary hover:bg-white/5'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {tab === 'overview' && (
          <>
            <div className="p-3.5 rounded-md bg-pro-surface border border-pro-border space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-pro-text-primary">
                <GraduationCap size={14} className="text-pro-cyan" />
                Research &amp; PhD Track
              </div>
              <p className="text-xs text-pro-text-secondary leading-relaxed">
                Focusing on <span className="text-pro-text-primary font-medium">RL &amp; Multi-Agent Systems (MARL)</span>.
                Published <span className="text-pro-text-primary">OrchestratorFlow</span> at NGAISL2026; targeting direct BTech → PhD (University of Alberta).
              </p>
              <button
                type="button"
                onClick={() => onAskAgent?.('Tell me about Shivam’s RL/MARL research and PhD roadmap')}
                className="text-[11px] font-medium text-pro-cyan hover:underline inline-flex items-center gap-1"
              >
                <Sparkles size={11} /> Ask Gwen about research
              </button>
            </div>

            <div className="p-3.5 rounded-md bg-pro-surface border border-pro-border space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-pro-text-primary">
                <Cpu size={14} className="text-pro-accent" />
                Core Engineering Stack
              </div>
              <div className="flex flex-wrap gap-1.5">
                {STACK_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onAskAgent?.(`What experience does Shivam have with ${tag}?`)}
                    className="px-2 py-0.5 rounded text-[11px] font-mono bg-pro-elevated text-pro-text-secondary border border-pro-border hover:border-pro-accent/50 hover:text-pro-text-primary transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-md bg-pro-surface border border-pro-border space-y-1.5">
              <div className="text-xs font-semibold text-pro-text-primary">TriviLabs Agency</div>
              <p className="text-xs text-pro-text-secondary leading-relaxed">
                Co-founded full-stack web &amp; AI automation agency serving Delhi NCR SMBs (<span className="font-mono text-pro-text-primary">trivilabs.in</span>).
              </p>
              <button
                type="button"
                onClick={() => onAskAgent?.('What is TriviLabs and what client projects has it delivered?')}
                className="text-[11px] font-medium text-pro-cyan hover:underline inline-flex items-center gap-1"
              >
                <Sparkles size={11} /> Explore TriviLabs
              </button>
            </div>
          </>
        )}

        {tab === 'github' && (
          <div className="space-y-2.5">
            {profile.github?.repos?.length > 0 ? (
              profile.github.repos.map((repo) => (
                <button
                  key={repo.name}
                  type="button"
                  onClick={() =>
                    onAskAgent?.(
                      `Inspect Shivam's GitHub repository "${repo.name}" and explain what it does.`
                    )
                  }
                  className="w-full text-left p-3 rounded-md bg-pro-surface border border-pro-border hover:border-pro-cyan/50 hover:bg-pro-elevated transition-all group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-pro-text-primary group-hover:text-pro-cyan transition-colors font-mono truncate">
                      {repo.name}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-amber-400 flex-shrink-0">
                      <Star size={11} /> {repo.stars}
                    </span>
                  </div>
                  {repo.description && (
                    <p className="text-[11px] text-pro-text-secondary mt-1 line-clamp-2">
                      {repo.description}
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-2 text-[10px] font-mono text-pro-text-muted">
                    {repo.language && (
                      <span className="px-1.5 py-0.5 rounded bg-white/5 text-pro-text-secondary">
                        {repo.language}
                      </span>
                    )}
                    <span>Click to inspect with Gwen →</span>
                  </div>
                </button>
              ))
            ) : (
              <div className="p-4 rounded-md bg-pro-surface border border-pro-border text-xs text-pro-text-secondary space-y-2">
                <p>Live GitHub repos will appear here when online, or ask Gwen directly.</p>
                <button
                  type="button"
                  onClick={() => onAskAgent?.("List Shivam's latest public GitHub repositories")}
                  className="px-3 py-1.5 rounded-sm bg-pro-accent text-white text-xs font-medium"
                >
                  Fetch via Gwen Agent
                </button>
              </div>
            )}
          </div>
        )}

        {tab === 'projects' && (
          <div className="space-y-2.5">
            {profile.featured_projects.map((proj) => (
              <button
                key={proj.name}
                type="button"
                onClick={() => onAskAgent?.(`Tell me in detail about ${proj.name}`)}
                className="w-full text-left p-3 rounded-md bg-pro-surface border border-pro-border hover:border-pro-accent/60 hover:bg-pro-elevated transition-all group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-pro-text-primary group-hover:text-indigo-300 transition-colors">
                    {proj.name}
                  </span>
                </div>
                <span className="inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-pro-accent-soft text-indigo-300">
                  {proj.tag}
                </span>
                <p className="text-[11px] text-pro-text-secondary mt-1.5 leading-relaxed">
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
