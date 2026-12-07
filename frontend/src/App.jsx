import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar/Sidebar';
import Header from './components/Header/Header';
import ChatWindow from './components/Chat/ChatWindow';
import InputBar from './components/Input/InputBar';
import DossierPanel from './components/Workspace/DossierPanel';
import { useSessions } from './hooks/useSessions';
import { useChat } from './hooks/useChat';
import DocPage from './components/DocPage';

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
  };

  const handleSelectSession = (id) => {
    selectSession(id);
    setHistoryOpen(false);
  };

  const handleSend = async (text) => {
    let activeId = currentSessionId;
    if (!activeId) {
      activeId = createSession();
    }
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
        {/* Left Panel: Shivam's Live Digital Twin Dossier */}
        {dossierOpen && (
          <div className="hidden lg:block w-[360px] xl:w-[390px] flex-shrink-0 h-full">
            <DossierPanel onAskAgent={handleSend} />
          </div>
        )}

        {/* Right Panel: Live Streaming AI Agent Chat */}
        <main className="flex-1 flex flex-col h-full overflow-hidden relative">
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

      {/* Slide-over Sessions Drawer */}
      {historyOpen && (
        <div
          onClick={() => setHistoryOpen(false)}
          className="fixed inset-0 bg-black/55 backdrop-blur-[2px] z-40"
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
