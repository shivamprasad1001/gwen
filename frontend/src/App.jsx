import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar/Sidebar';
import Header from './components/Header/Header';
import ChatWindow from './components/Chat/ChatWindow';
import InputBar from './components/Input/InputBar';
import DossierPanel from './components/Workspace/DossierPanel';
import { useSessions } from './hooks/useSessions';
import { useChat } from './hooks/useChat';
import DocPage from './components/DocPage';
import { twMerge } from 'tailwind-merge';

function App() {
  const {
    currentSession,
    currentSessionId,
    createSession,
    selectSession,
    updateSessionMessages,
    deleteSession,
    clearAllSessions,
    getGroupedSessions,
  } = useSessions();

  const {
    sendMessage,
    stopStreaming,
    retryLast,
    regenerateLast,
    editLastUserMessage,
    sendFeedback,
    isLoading,
    isWakingUp,
    activeTool,
    error,
    suggestions,
    suggestionsVisible,
    setSuggestionsVisible,
  } = useChat(
    currentSessionId,
    currentSession?.messages,
    updateSessionMessages
  );

  const [historyOpen, setHistoryOpen] = useState(false);
  const [dossierOpen, setDossierOpen] = useState(true);
  const [mobileTab, setMobileTab] = useState('chat'); // 'chat' (default) | 'dossier'
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (path) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
  };

  const handleNewChat = () => {
    createSession();
    setHistoryOpen(false);
    setMobileTab('chat');
  };

  const handleSelectSession = (id) => {
    selectSession(id);
    setHistoryOpen(false);
    setMobileTab('chat');
  };

  const handleSend = async (text) => {
    let activeId = currentSessionId;
    if (!activeId) {
      activeId = createSession();
    }
    setMobileTab('chat');
    await sendMessage(text, activeId);
  };

  if (currentPath === '/doc' || currentPath === '/docs') {
    return <DocPage onBack={() => navigateTo('/')} />;
  }

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-pro-base overflow-hidden relative font-sans text-pro-text-primary">
      <Header
        onDocsClick={() => navigateTo('/doc')}
        onToggleHistory={() => setHistoryOpen((prev) => !prev)}
        dossierOpen={dossierOpen}
        onToggleDossier={() => setDossierOpen((prev) => !prev)}
      />

      <div className="flex-1 flex overflow-hidden relative">
        {/* Desktop Left Dossier Rail (>= 1024px) */}
        {dossierOpen && (
          <div className="hidden lg:block w-80 flex-shrink-0 h-full">
            <DossierPanel onAskAgent={handleSend} />
          </div>
        )}

        {/* Mobile Dossier Tab (< 1024px) */}
        {mobileTab === 'dossier' && (
          <div className="lg:hidden flex-1 h-full overflow-hidden">
            <DossierPanel onAskAgent={handleSend} />
          </div>
        )}

        {/* Right Chat Pane */}
        <main
          className={twMerge(
            'flex-1 flex flex-col h-full overflow-hidden relative',
            mobileTab === 'dossier' ? 'hidden lg:flex' : 'flex'
          )}
        >
          <ChatWindow
            messages={currentSession?.messages || []}
            isLoading={isLoading}
            isWakingUp={isWakingUp}
            activeTool={activeTool}
            error={error}
            onSendMessage={handleSend}
            onRegenerate={regenerateLast}
            onRetry={retryLast}
            onEditLastUser={editLastUserMessage}
            onFeedback={sendFeedback}
          />

          <InputBar
            onSend={handleSend}
            onStop={stopStreaming}
            isLoading={isLoading}
            suggestions={suggestions}
            suggestionsVisible={suggestionsVisible}
            setSuggestionsVisible={setSuggestionsVisible}
          />
        </main>
      </div>

      {/* Mobile (<1024px) Bottom Tab Bar: Dossier | Chat (44px touch targets + safe-area) */}
      <nav
        aria-label="Mobile workspace view"
        className="lg:hidden flex border-t border-pro-border bg-pro-surface pb-[env(safe-area-inset-bottom)]"
      >
        {[
          { id: 'dossier', label: 'Dossier' },
          { id: 'chat', label: 'Chat' },
        ].map((t) => {
          const active = mobileTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setMobileTab(t.id)}
              aria-current={active ? 'page' : undefined}
              className={twMerge(
                'flex-1 min-h-[44px] text-sm font-medium border-t-2 transition-colors',
                active
                  ? 'border-pro-accent text-pro-text-primary bg-pro-elevated'
                  : 'border-transparent text-pro-text-secondary hover:text-pro-text-primary'
              )}
            >
              {t.label}
            </button>
          );
        })}
      </nav>

      {/* Sessions Drawer */}
      {historyOpen && (
        <div
          onClick={() => setHistoryOpen(false)}
          className="fixed inset-0 bg-black/60 z-40"
        />
      )}
      <Sidebar
        isOpen={historyOpen}
        groupedSessions={getGroupedSessions()}
        currentSessionId={currentSessionId}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
        onDeleteSession={deleteSession}
        onClearHistory={clearAllSessions}
        onDocsClick={() => navigateTo('/doc')}
      />
    </div>
  );
}

export default App;
