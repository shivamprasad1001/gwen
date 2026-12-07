import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSessions } from '../useSessions';
import { useChat } from '../useChat';
import * as client from '../../api/client';

vi.mock('../../api/client', () => {
  return {
    default: {
      post: vi.fn().mockResolvedValue({ data: { suggestions: ['Q1?', 'Q2?', 'Q3?'] } }),
    },
    streamChat: vi.fn(),
    fetchSessions: vi.fn().mockResolvedValue([]),
    deleteSessionRemote: vi.fn().mockResolvedValue({ deleted: true }),
    clearSessionsRemote: vi.fn().mockResolvedValue({ deleted_count: 0 }),
    submitFeedback: vi.fn().mockResolvedValue({ status: 'recorded' }),
  };
});

describe('useChat + useSessions (streaming & new chat)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    client.fetchSessions.mockResolvedValue([]);
  });

  it('persists the first message and streamed assistant reply in a fresh chat', async () => {
    client.streamChat.mockImplementationOnce(async (_payload, callbacks) => {
      callbacks.onMeta?.({
        session_id: 's1',
        message_id: 'm1',
        sources: [{ source: 'about.md', section: 'Identity', score: 0.9 }],
      });
      callbacks.onDelta?.('Hey! ');
      callbacks.onDelta?.('I am Gwen.');
      callbacks.onDone?.({ provider: 'gemini' });
    });

    const { result } = renderHook(() => {
      const sessionsHook = useSessions();
      const chatHook = useChat(
        sessionsHook.currentSessionId,
        sessionsHook.currentSession?.messages,
        sessionsHook.updateSessionMessages
      );
      return { ...sessionsHook, ...chatHook };
    });

    expect(result.current.currentSessionId).toBeNull();

    await act(async () => {
      const activeId = result.current.createSession();
      await result.current.sendMessage('Who is Shivam?', activeId);
    });

    expect(result.current.sessions).toHaveLength(1);
    const session = result.current.sessions[0];
    expect(session.messages).toHaveLength(2);
    expect(session.messages[0].role).toBe('user');
    expect(session.messages[0].content).toBe('Who is Shivam?');
    expect(session.messages[1].role).toBe('assistant');
    expect(session.messages[1].content).toBe('Hey! I am Gwen.');
    expect(session.messages[1].sources).toHaveLength(1);
    expect(session.title).toBe('Who is Shivam?');
  });
});
