import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'https://gwen-ccgg.onrender.com/api';

const CLIENT_ID_KEY = 'gwen_client_id';

export const getClientId = () => {
  try {
    let id = localStorage.getItem(CLIENT_ID_KEY);
    if (!id) {
      id = uuidv4();
      localStorage.setItem(CLIENT_ID_KEY, id);
    }
    return id;
  } catch {
    return 'anonymous';
  }
};

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 65000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  config.headers = config.headers || {};
  config.headers['X-Client-Id'] = getClientId();
  return config;
});

const RETRYABLE_STATUSES = new Set([502, 503, 504]);

const isRetryableError = (err) => {
  if (!err) return false;
  if (err.name === 'AbortError') return false;
  if (err.code === 'ECONNABORTED' || err.code === 'ERR_NETWORK') return true;
  if (!err.response) return true;
  return RETRYABLE_STATUSES.has(err.response.status);
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const chat = async (
  { message, history, session_id, app_id },
  { onWakingUp, maxRetries = 2 } = {}
) => {
  let attempt = 0;
  let lastError = null;

  while (attempt <= maxRetries) {
    try {
      const response = await api.post('/chat', {
        message,
        history,
        session_id,
        client_id: getClientId(),
        app_id: app_id || 'default',
      });
      onWakingUp?.(false);
      return response.data;
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries && isRetryableError(err)) {
        onWakingUp?.(true);
        await sleep(2000 * Math.pow(2, attempt));
        attempt += 1;
        continue;
      }
      onWakingUp?.(false);
      throw err;
    }
  }

  onWakingUp?.(false);
  throw lastError;
};

export const streamChat = async (
  { message, history, session_id, app_id },
  { signal, onWakingUp, onMeta, onStep, onTool, onDelta, onDone, maxRetries = 2 } = {}
) => {
  let attempt = 0;
  let response = null;

  while (attempt <= maxRetries) {
    try {
      response = await fetch(`${API_BASE_URL}/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Client-Id': getClientId(),
        },
        body: JSON.stringify({
          message,
          history,
          session_id,
          client_id: getClientId(),
          app_id: app_id || 'default',
        }),
        signal,
      });

      if (RETRYABLE_STATUSES.has(response.status) && attempt < maxRetries) {
        onWakingUp?.(true);
        await sleep(2000 * Math.pow(2, attempt));
        attempt += 1;
        continue;
      }
      break;
    } catch (err) {
      if (err.name === 'AbortError') throw err;
      if (attempt < maxRetries) {
        onWakingUp?.(true);
        await sleep(2000 * Math.pow(2, attempt));
        attempt += 1;
        continue;
      }
      onWakingUp?.(false);
      throw err;
    }
  }

  onWakingUp?.(false);

  if (!response || !response.ok) {
    const text = response ? await response.text().catch(() => '') : '';
    let detail = 'Wait, I am having trouble connecting. Try again?';
    try {
      const parsed = JSON.parse(text);
      if (parsed.detail) detail = parsed.detail;
    } catch {
      // keep default detail
    }
    const err = new Error(detail);
    err.status = response?.status;
    throw err;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  const processBlock = (block) => {
    const lines = block.split('\n');
    let eventType = 'message';
    const dataLines = [];
    for (const line of lines) {
      if (line.startsWith('event:')) {
        eventType = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trim());
      }
    }
    if (!dataLines.length) return;
    const payload = JSON.parse(dataLines.join('\n'));
    if (eventType === 'meta') onMeta?.(payload);
    else if (eventType === 'step') onStep?.(payload);
    else if (eventType === 'tool') onTool?.(payload);
    else if (eventType === 'delta') onDelta?.(payload.text || '');
    else if (eventType === 'done') onDone?.(payload);
    else if (eventType === 'error') {
      throw new Error(payload.detail || 'Streaming error');
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const blocks = buffer.split('\n\n');
    buffer = blocks.pop() || '';
    for (const block of blocks) {
      if (block.trim()) processBlock(block);
    }
  }
  if (buffer.trim()) processBlock(buffer);
};

export const fetchSessions = () =>
  api.get('/sessions').then((r) => r.data?.sessions || []);

export const deleteSessionRemote = (sessionId) =>
  api.delete(`/sessions/${sessionId}`).then((r) => r.data);

export const clearSessionsRemote = () =>
  api.delete('/sessions').then((r) => r.data);

export const submitFeedback = (payload) =>
  api.post('/feedback', payload).then((r) => r.data);

export const fetchLiveProfile = () =>
  api.get('/profile/live').then((r) => r.data);

export default api;
