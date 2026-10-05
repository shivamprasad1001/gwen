import React, { useState } from 'react';
import { Plus, Trash2, AlertTriangle } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import SessionList from './SessionList';
import gwenAvatarUrl from '../../assets/gwen-avatar.svg';

const Sidebar = ({
  isOpen,
  groupedSessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onClearHistory,
  onDocsClick,
}) => {
  const [showConfirm, setShowConfirm] = useState(false);

  const hasSessions = Object.values(groupedSessions).some(g => g.length > 0);

  const handleClearAll = () => {
    onClearHistory();
    setShowConfirm(false);
  };

  return (
    <aside
      className={twMerge(
        "fixed md:relative top-0 left-0 h-full glass border-r border-pro-border flex flex-col transition-transform duration-[280ms] cubic-bezier(0.4, 0, 0.2, 1) z-50",
        "w-[280px]",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      {/* Sidebar Header with Avatar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '20px 16px 12px'
      }}>
        <div style={{
          width: 28,
          height: 28,
          borderRadius: '50%',
          overflow: 'hidden',
          flexShrink: 0
        }}>
          <img src={gwenAvatarUrl} width="28" height="28" alt="Gwen" />
        </div>
        <span style={{
          fontFamily: 'Lora, serif',
          fontStyle: 'italic',
          fontSize: 17,
          color: '#F5F5F7'
        }}>Gwen</span>
      </div>

      <div className="px-6 pb-3">
        <p className="text-[12px] text-pro-text-secondary font-sans leading-tight">
          your conversations
        </p>
      </div>

      {/* New Chat Button */}
      <div className="px-4 mb-2">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 border border-pro-accent text-pro-accent rounded-md font-sans text-[14px] font-medium transition-all duration-200 hover:bg-pro-accent-soft/30 active:scale-[0.98]"
        >
          <Plus size={16} />
          New Chat
        </button>
      </div>

      <div className="h-[1px] bg-pro-border mx-4 my-2 opacity-50" />

      {/* Session List */}
      <SessionList
        groupedSessions={groupedSessions}
        currentSessionId={currentSessionId}
        onSelectSession={onSelectSession}
        onDeleteSession={onDeleteSession}
      />

      {/* Sidebar Footer */}
      <footer className="p-5 border-t border-pro-border bg-pro-sidebar/50">

        {/* Confirm Overlay */}
        {showConfirm && (
          <div
            style={{
              background: 'rgba(28,28,30,0.97)',
              border: '1px solid rgba(10,132,255,0.25)',
              borderRadius: 10,
              padding: '14px 12px',
              marginBottom: 12,
              animation: 'fadeSlideUp 160ms ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <AlertTriangle size={13} color="#ff453a" />
              <span style={{ fontSize: 12, color: '#ff453a', fontWeight: 600 }}>
                Delete all history?
              </span>
            </div>
            <p style={{ fontSize: 11, color: '#86868B', marginBottom: 12, lineHeight: 1.5 }}>
              This removes all conversations from this device. It cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => setShowConfirm(false)}
                style={{
                  flex: 1,
                  padding: '6px 0',
                  fontSize: 12,
                  borderRadius: 6,
                  border: '1px solid rgba(134,134,139,0.3)',
                  background: 'transparent',
                  color: '#86868B',
                  cursor: 'pointer',
                  transition: 'background 150ms',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(134,134,139,0.1)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                Cancel
              </button>
              <button
                onClick={handleClearAll}
                style={{
                  flex: 1,
                  padding: '6px 0',
                  fontSize: 12,
                  fontWeight: 600,
                  borderRadius: 6,
                  border: '1px solid rgba(255,69,58,0.4)',
                  background: 'rgba(255,69,58,0.12)',
                  color: '#ff453a',
                  cursor: 'pointer',
                  transition: 'background 150ms',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,69,58,0.22)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,69,58,0.12)'}
              >
                Delete All
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-1">
          <button 
            onClick={onDocsClick}
            className="text-[12px] text-left text-pro-text-secondary hover:text-pro-accent font-medium transition-colors mb-2.5 border border-pro-border rounded p-2 flex items-center justify-center gap-1.5 bg-pro-surface/40 hover:bg-pro-surface transition-all active:scale-[0.98]"
          >
            Developer API Docs
          </button>
          <p className="text-[11px] text-pro-text-muted">
            Powered by <span className="font-medium">Gemini + Groq</span>
          </p>
          <p className="text-[11px] text-pro-text-muted flex items-center gap-1">
            Made by <span className="text-pro-accent font-medium">Shivam</span>
          </p>

          {/* Clear History Button */}
          {hasSessions && !showConfirm && (
            <button
              onClick={() => setShowConfirm(true)}
              className="mt-3 flex items-center gap-1.5 text-[11px] text-pro-text-muted hover:text-red-400 transition-colors duration-150 group"
            >
              <Trash2
                size={11}
                className="group-hover:text-red-400 transition-colors duration-150"
              />
              Clear all history
            </button>
          )}
        </div>
      </footer>

      <style>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
