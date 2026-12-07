import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useSessions } from '../useSessions';
import * as client from '../../api/client';

vi.mock('../../api/client', () => ({
  fetchSessions: vi.fn(),
  deleteSessionRemote: vi.fn().mockResolvedValue({ deleted: true }),
  clearSessionsRemote: vi.fn().mockResolvedValue({ deleted_count: 1 }),
}));

describe('useSessions', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    client.fetchSessions.mockResolvedValue([]);
  });

  it('creates, updates, groups, and deletes sessions', () => {
    const { result } = renderHook(() => useSessions());

    let id;
    act(() => {
      id = result.current.createSession();
    });

    expect(result.current.currentSessionId).toBe(id);
    expect(result.current.sessions).toHaveLength(1);

    act(() => {
      result.current.updateSessionMessages(id, (prev) => [
        ...prev,
        { role: 'user', content: 'Tell me about OrchestratorFlow' },
      ]);
    });

    expect(result.current.currentSession.messages).toHaveLength(1);
    expect(result.current.currentSession.title).toBe('Tell me about OrchestratorFlow');
    expect(result.current.getGroupedSessions().today).toHaveLength(1);

    act(() => {
      result.current.deleteSession(id);
    });

    expect(result.current.sessions).toHaveLength(0);
    expect(result.current.currentSessionId).toBeNull();
  });

  it('hydrates sessions from remote MongoDB API on mount', async () => {
    client.fetchSessions.mockResolvedValueOnce([
      {
        id: 'remote-1',
        title: 'Remote Chat',
        createdAt: new Date().toISOString(),
        messages: [{ role: 'user', content: 'Hello from Mongo' }],
      },
    ]);

    const { result } = renderHook(() => useSessions());

    await waitFor(() => {
      expect(result.current.sessions).toHaveLength(1);
    });
    expect(result.current.sessions[0].id).toBe('remote-1');
  });
});
