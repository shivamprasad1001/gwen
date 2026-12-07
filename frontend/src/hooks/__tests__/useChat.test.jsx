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
    chat: vi.fn(),
  };
});

describe('useChat + useSessions (new chat first message)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('persists the first message and assistant reply when starting a fresh chat', async () => {
    client.chat.mockResolvedValueOnce({
      reply: 'Hey! I am Gwen, Shivam’s digital twin.',
      session_id: 'mock-session',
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
    expect(session.messages[1].content).toBe('Hey! I am Gwen, Shivam’s digital twin.');
    expect(session.title).toBe('Who is Shivam?');
  });
});
