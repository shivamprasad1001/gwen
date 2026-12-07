import { useState, useCallback, useRef, useEffect } from 'react';
import api, { chat } from '../api/client';
import { getKeywordSuggestions } from '../utils/getKeywordSuggestions';

export const useChat = (
  currentSessionId,
  currentSessionMessages,
  updateSessionMessages
) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isWakingUp, setIsWakingUp] = useState(false);
  const [error, setError] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionsVisible, setSuggestionsVisible] = useState(false);

  const messagesRef = useRef(currentSessionMessages || []);
  useEffect(() => {
    messagesRef.current = currentSessionMessages || [];
  }, [currentSessionMessages]);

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
    } catch (err) {
      console.warn('Backend suggestions failed, falling back to keywords:', err);
      const fallback = getKeywordSuggestions(assistantReply);
      setSuggestions(fallback);
      setSuggestionsVisible(true);
    }
  }, []);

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
        role: 'user',
        content: trimmed,
        timestamp: new Date().toISOString(),
      };

      // Functional update avoids stale closures on newly created sessions
      updateSessionMessages(targetId, (prev) => [...prev, userMessage]);
      setIsLoading(true);
      setIsWakingUp(false);
      setError(null);

      try {
        const history = priorMessages.slice(-10).map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const response = await chat(
          {
            session_id: targetId,
            message: trimmed,
            history,
            app_id: import.meta.env.VITE_APP_ID || 'gwen-site',
          },
          {
            onWakingUp: setIsWakingUp,
          }
        );

        const assistantMessage = {
          role: 'assistant',
          content: response.reply,
          sources: response.sources || [],
          timestamp: new Date().toISOString(),
        };

        updateSessionMessages(targetId, (prev) => [...prev, assistantMessage]);

        setTimeout(() => {
          fetchSuggestions(trimmed, response.reply);
        }, 400);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            'Wait, I am having trouble connecting. Try again?'
        );
        console.error('Chat error:', err);
      } finally {
        setIsLoading(false);
        setIsWakingUp(false);
      }
    },
    [currentSessionId, updateSessionMessages, fetchSuggestions]
  );

  return {
    sendMessage,
    isLoading,
    isWakingUp,
    error,
    suggestions,
    suggestionsVisible,
    setSuggestionsVisible,
  };
};
