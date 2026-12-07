import { useState, useCallback, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import api, { streamChat, submitFeedback } from '../api/client';
import { getKeywordSuggestions } from '../utils/getKeywordSuggestions';

export const useChat = (
  currentSessionId,
  currentSessionMessages,
  updateSessionMessages
) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isWakingUp, setIsWakingUp] = useState(false);
  const [activeTool, setActiveTool] = useState('');
  const [error, setError] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionsVisible, setSuggestionsVisible] = useState(false);

  const messagesRef = useRef(currentSessionMessages || []);
  useEffect(() => {
    messagesRef.current = currentSessionMessages || [];
  }, [currentSessionMessages]);

  const abortControllerRef = useRef(null);
  const lastRequestRef = useRef(null);

  const fetchSuggestions = useCallback(async (userMsg, assistantReply) => {
    try {
      const response = await api.post('/suggestions', {
        last_user_message: userMsg,
        last_assistant_reply: assistantReply,
      });

      const data = response.data || response;
      if (data.suggestions && data.suggestions.length === 3) {
        setSuggestions(data.suggestions);
        setSuggestionsVisible(true);
      } else {
        throw new Error('Invalid suggestions format');
      }
    } catch {
      const fallback = getKeywordSuggestions(assistantReply);
      setSuggestions(fallback);
      setSuggestionsVisible(true);
    }
  }, []);

  const executeStream = useCallback(
    async (targetId, trimmed, priorMessages) => {
      const assistantMsgId = uuidv4();
      let streamedText = '';
      let metaSources = [];
      let metaChunks = [];
      let metaProvider = '';
      let cotSteps = [];
      let serverMsgId = assistantMsgId;

      const controller = new AbortController();
      abortControllerRef.current = controller;
      lastRequestRef.current = { targetId, trimmed, priorMessages };

      setIsLoading(true);
      setIsWakingUp(false);
      setActiveTool('');
      setError(null);

      // Insert placeholder streaming assistant message
      updateSessionMessages(targetId, (prev) => [
        ...prev,
        {
          id: assistantMsgId,
          role: 'assistant',
          content: '',
          sources: [],
          steps: [],
          isStreaming: true,
          timestamp: new Date().toISOString(),
        },
      ]);

      try {
        const history = priorMessages.slice(-16).map((m) => ({
          role: m.role,
          content: m.content,
        }));

        await streamChat(
          {
            session_id: targetId,
            message: trimmed,
            history,
            app_id: import.meta.env.VITE_APP_ID || 'gwen-site',
          },
          {
            signal: controller.signal,
            onWakingUp: setIsWakingUp,
            onMeta: (meta) => {
              metaSources = meta.sources || [];
              metaChunks = meta.retrieved_chunks || [];
              if (meta.message_id) serverMsgId = meta.message_id;
              if (meta.provider) metaProvider = meta.provider;
              updateSessionMessages(targetId, (prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId
                    ? { ...m, sources: metaSources, retrieved_chunks: metaChunks }
                    : m
                )
              );
            },
            onStep: (step) => {
              // Replace any prior running step of same stage or append
              const idx = cotSteps.findIndex(
                (s) => s.stage === step.stage && s.status === 'running'
              );
              if (idx !== -1 && step.status === 'done') {
                cotSteps = cotSteps.map((s, i) => (i === idx ? step : s));
              } else if (step.stage === 'retrieve') {
                cotSteps = cotSteps.filter((s) => s.stage !== 'analyze').concat(step);
              } else {
                cotSteps = [...cotSteps, step];
              }
              updateSessionMessages(targetId, (prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, steps: cotSteps } : m
                )
              );
            },
            onTool: (toolEvent) => {
              const labels = {
                list_github_repos: 'Checking GitHub repos...',
                get_project: 'Inspecting project & GitHub...',
                read_portfolio_page: 'Reading portfolio...',
                search_knowledge: 'Searching knowledge base...',
                get_resume_link: 'Fetching resume links...',
                schedule_contact: 'Fetching contact info...',
              };
              setActiveTool(labels[toolEvent?.tool] || 'Using tool...');
            },
            onDelta: (delta) => {
              setActiveTool('');
              streamedText += delta;
              updateSessionMessages(targetId, (prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId
                    ? { ...m, content: streamedText, sources: metaSources }
                    : m
                )
              );
            },
            onDone: (done) => {
              if (done.provider) metaProvider = done.provider;
            },
          }
        );

        updateSessionMessages(targetId, (prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  id: serverMsgId,
                  content: streamedText,
                  sources: metaSources,
                  retrieved_chunks: metaChunks,
                  steps: cotSteps,
                  provider: metaProvider,
                  isStreaming: false,
                }
              : m
          )
        );

        if (streamedText) {
          setTimeout(() => {
            fetchSuggestions(trimmed, streamedText);
          }, 400);
        }
      } catch (err) {
        if (err.name === 'AbortError') {
          updateSessionMessages(targetId, (prev) =>
            prev.map((m) =>
              m.id === assistantMsgId
                ? { ...m, isStreaming: false, content: streamedText || '*Stopped.*' }
                : m
            )
          );
        } else {
          // Remove empty placeholder on error
          updateSessionMessages(targetId, (prev) =>
            prev.filter((m) => m.id !== assistantMsgId || m.content.length > 0)
          );
          setError(
            err.message ||
              err.response?.data?.detail ||
              'Wait, I am having trouble connecting. Try again?'
          );
        }
      } finally {
        abortControllerRef.current = null;
        setIsLoading(false);
        setIsWakingUp(false);
        setActiveTool('');
      }
    },
    [updateSessionMessages, fetchSuggestions]
  );

  const sendMessage = useCallback(
    async (text, explicitSessionId) => {
      const trimmed = (text || '').trim();
      if (!trimmed) return;

      const targetId = explicitSessionId ?? currentSessionId;
      if (!targetId) return;

      setSuggestionsVisible(false);

      const priorMessages =
        explicitSessionId && explicitSessionId !== currentSessionId
          ? []
          : messagesRef.current;

      const userMessage = {
        id: uuidv4(),
        role: 'user',
        content: trimmed,
        timestamp: new Date().toISOString(),
      };

      updateSessionMessages(targetId, (prev) => [...prev, userMessage]);
      await executeStream(targetId, trimmed, priorMessages);
    },
    [currentSessionId, updateSessionMessages, executeStream]
  );

  const stopStreaming = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  const retryLast = useCallback(async () => {
    const last = lastRequestRef.current;
    if (!last || isLoading) return;
    await executeStream(last.targetId, last.trimmed, last.priorMessages);
  }, [executeStream, isLoading]);

  const regenerateLast = useCallback(async () => {
    if (!currentSessionId || isLoading) return;
    const msgs = messagesRef.current;
    if (!msgs.length) return;

    let lastUserIdx = -1;
    for (let i = msgs.length - 1; i >= 0; i -= 1) {
      if (msgs[i].role === 'user') {
        lastUserIdx = i;
        break;
      }
    }
    if (lastUserIdx === -1) return;

    const lastUserMsg = msgs[lastUserIdx];
    const prior = msgs.slice(0, lastUserIdx);
    const kept = msgs.slice(0, lastUserIdx + 1);
    updateSessionMessages(currentSessionId, kept);
    await executeStream(currentSessionId, lastUserMsg.content, prior);
  }, [currentSessionId, isLoading, updateSessionMessages, executeStream]);

  const editLastUserMessage = useCallback(
    async (newContent) => {
      const trimmed = (newContent || '').trim();
      if (!trimmed || !currentSessionId || isLoading) return;
      const msgs = messagesRef.current;

      let lastUserIdx = -1;
      for (let i = msgs.length - 1; i >= 0; i -= 1) {
        if (msgs[i].role === 'user') {
          lastUserIdx = i;
          break;
        }
      }
      if (lastUserIdx === -1) return;

      const prior = msgs.slice(0, lastUserIdx);
      const updatedUserMsg = {
        ...msgs[lastUserIdx],
        content: trimmed,
        timestamp: new Date().toISOString(),
      };
      updateSessionMessages(currentSessionId, [...prior, updatedUserMsg]);
      await executeStream(currentSessionId, trimmed, prior);
    },
    [currentSessionId, isLoading, updateSessionMessages, executeStream]
  );

  const sendFeedback = useCallback(
    async (messageIndex, rating) => {
      if (!currentSessionId) return;
      const msgs = messagesRef.current;
      const targetMsg = msgs[messageIndex];
      if (!targetMsg || targetMsg.role !== 'assistant') return;

      const prevUserMsg =
        messageIndex > 0 && msgs[messageIndex - 1]?.role === 'user'
          ? msgs[messageIndex - 1].content
          : '';

      updateSessionMessages(currentSessionId, (prev) =>
        prev.map((m, idx) => (idx === messageIndex ? { ...m, feedback: rating } : m))
      );

      try {
        await submitFeedback({
          session_id: currentSessionId,
          message_id: targetMsg.id || String(messageIndex),
          rating,
          question: prevUserMsg,
          answer: targetMsg.content,
          provider: targetMsg.provider || '',
          retrieved_chunks: targetMsg.retrieved_chunks || [],
        });
      } catch {
        // Non-fatal if feedback endpoint is offline
      }
    },
    [currentSessionId, updateSessionMessages]
  );

  return {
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
  };
};
