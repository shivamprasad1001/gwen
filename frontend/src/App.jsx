import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSessions } from './hooks/useSessions';
import { useChat } from './hooks/useChat';
import { fetchLiveProfile } from './api/client';
import LandingPage from './components/Landing/LandingPage';
import ChatWorkspace from './components/Chat/ChatWorkspace';
import KnowledgeBasePage from './components/Knowledge/KnowledgeBasePage';
import RagInspectorPage from './components/Inspector/RagInspectorPage';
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
    sendFeedback,
    isLoading,
    isWakingUp,
    activeTool,
    error,
    suggestions,
    suggestionsVisible,
  } = useChat(
    currentSessionId,
    currentSession?.messages,
    updateSessionMessages
  );

  const [currentPath, setCurrentPath] = useState(window.location.pathname || '/');
  const [liveProfile, setLiveProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const syncGithub = useCallback(async () => {
    setIsSyncing(true);
    setProfileError(null);
    try {
      const data = await fetchLiveProfile();
      setLiveProfile(data);
    } catch (err) {
      setProfileError(err?.message || 'Failed to load live profile');
    } finally {
      setIsSyncing(false);
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    setProfileLoading(true);
    fetchLiveProfile()
      .then((data) => {
        if (active && data) {
          setLiveProfile(data);
          setProfileError(null);
        }
      })
      .catch((err) => {
        if (active) setProfileError(err?.message || 'Offline');
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const statusText = useMemo(() => {
    if (profileLoading && !liveProfile) return 'Connecting to server...';
    if (!liveProfile) return 'Backend offline';
    const repoCount = liveProfile.github?.repos?.length ?? 0;
    const ghState = liveProfile.github?.live ? 'GitHub live' : 'GitHub cached';
    return `${repoCount} repos · ${ghState}`;
  }, [profileLoading, liveProfile]);

  const navigateTo = useCallback((path) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleSend = useCallback(
    async (text) => {
      let activeId = currentSessionId;
      if (!activeId) {
        activeId = createSession();
      }
      await sendMessage(text, activeId);
    },
    [currentSessionId, createSession, sendMessage]
  );

  const handleAskInWorkspace = useCallback(
    async (prompt) => {
      navigateTo('/chat');
      const activeId = currentSessionId || createSession();
      await sendMessage(prompt, activeId);
    },
    [navigateTo, currentSessionId, createSession, sendMessage]
  );

  const handleResetThread = useCallback(() => {
    createSession();
  }, [createSession]);

  if (currentPath === '/doc' || currentPath === '/docs') {
    return <DocPage onBack={() => navigateTo('/')} />;
  }

  if (currentPath === '/knowledge') {
    return (
      <KnowledgeBasePage
        onNavigate={navigateTo}
        liveProfile={liveProfile}
        profileLoading={profileLoading}
        profileError={profileError}
        onSyncGithub={syncGithub}
        isSyncing={isSyncing}
        statusText={statusText}
      />
    );
  }

  if (currentPath === '/inspector') {
    return (
      <RagInspectorPage
        onNavigate={navigateTo}
        messages={currentSession?.messages || []}
        liveProfile={liveProfile}
        statusText={statusText}
      />
    );
  }

  if (currentPath === '/chat' || currentPath === '/workspace') {
    return (
      <ChatWorkspace
        onNavigate={navigateTo}
        messages={currentSession?.messages || []}
        isLoading={isLoading}
        isWakingUp={isWakingUp}
        activeTool={activeTool}
        error={error}
        suggestions={suggestions}
        suggestionsVisible={suggestionsVisible}
        onSendMessage={handleSend}
        onStopStreaming={stopStreaming}
        onRetry={retryLast}
        onRegenerate={regenerateLast}
        onFeedback={sendFeedback}
        onResetThread={handleResetThread}
        groupedSessions={getGroupedSessions()}
        currentSessionId={currentSessionId}
        onSelectSession={selectSession}
        onDeleteSession={deleteSession}
        onClearHistory={clearAllSessions}
        liveProfile={liveProfile}
        statusText={statusText}
      />
    );
  }

  return (
    <LandingPage
      onNavigate={navigateTo}
      onAskInWorkspace={handleAskInWorkspace}
      liveProfile={liveProfile}
    />
  );
}

export default App;
