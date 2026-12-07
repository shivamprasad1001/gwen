import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  fetchSessions,
  deleteSessionRemote,
  clearSessionsRemote,
} from '../api/client';

const STORAGE_KEY = 'gwen_sessions';

export const useSessions = () => {
  const [sessions, setSessions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [currentSessionId, setCurrentSessionId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    } catch {
      // Ignore storage quota errors
    }
  }, [sessions]);

  // Hydrate server-side MongoDB sessions on mount
  useEffect(() => {
    let active = true;
    fetchSessions()
      .then((remoteSessions) => {
        if (!active || !Array.isArray(remoteSessions) || remoteSessions.length === 0) {
          return;
        }
        setSessions((local) => {
          const map = new Map();
          for (const s of local) map.set(s.id, s);
          for (const rs of remoteSessions) {
            const existing = map.get(rs.id);
            if (!existing || (rs.messages?.length || 0) >= (existing.messages?.length || 0)) {
              map.set(rs.id, rs);
            }
          }
          return Array.from(map.values()).sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          );
        });
      })
      .catch(() => {
        // Offline or backend unavailable; localStorage remains active
      });
    return () => {
      active = false;
    };
  }, []);

  const currentSession = sessions.find((s) => s.id === currentSessionId) || null;

  const createSession = useCallback(() => {
    const newSession = {
      id: uuidv4(),
      title: 'New Conversation',
      createdAt: new Date().toISOString(),
      messages: [],
    };
    setSessions((prev) => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    return newSession.id;
  }, []);

  const selectSession = useCallback((id) => {
    setCurrentSessionId(id);
  }, []);

  const updateSessionMessages = useCallback((id, messagesOrUpdater) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;

        const nextMessages =
          typeof messagesOrUpdater === 'function'
            ? messagesOrUpdater(s.messages || [])
            : messagesOrUpdater;

        let title = s.title;
        if (title === 'New Conversation' && nextMessages.length > 0) {
          const firstUserMsg = nextMessages.find((m) => m.role === 'user');
          if (firstUserMsg) {
            title =
              firstUserMsg.content.slice(0, 40) +
              (firstUserMsg.content.length > 40 ? '...' : '');
          }
        }
        return { ...s, messages: nextMessages, title };
      })
    );
  }, []);

  const deleteSession = useCallback((id) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    setCurrentSessionId((prevId) => (prevId === id ? null : prevId));
    deleteSessionRemote(id).catch(() => {});
  }, []);

  const clearCurrentSession = useCallback(() => {
    setCurrentSessionId(null);
  }, []);

  const clearAllSessions = useCallback(() => {
    setSessions([]);
    setCurrentSessionId(null);
    clearSessionsRemote().catch(() => {});
  }, []);

  const getGroupedSessions = useCallback(() => {
    const groups = {
      today: [],
      yesterday: [],
      last7days: [],
      older: [],
    };

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const last7 = new Date(today);
    last7.setDate(last7.getDate() - 7);

    sessions.forEach((session) => {
      const date = new Date(session.createdAt);
      if (date >= today) groups.today.push(session);
      else if (date >= yesterday) groups.yesterday.push(session);
      else if (date >= last7) groups.last7days.push(session);
      else groups.older.push(session);
    });

    return groups;
  }, [sessions]);

  return {
    sessions,
    currentSession,
    currentSessionId,
    createSession,
    selectSession,
    updateSessionMessages,
    deleteSession,
    clearCurrentSession,
    clearAllSessions,
    getGroupedSessions,
  };
};
