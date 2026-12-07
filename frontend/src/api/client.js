import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'https://gwen-ccgg.onrender.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 65000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const RETRYABLE_STATUSES = new Set([502, 503, 504]);

const isRetryableError = (err) => {
  if (!err) return false;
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
        app_id: app_id || 'default',
      });
      onWakingUp?.(false);
      return response.data;
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries && isRetryableError(err)) {
        onWakingUp?.(true);
        const delayMs = 2000 * Math.pow(2, attempt);
        await sleep(delayMs);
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

export default api;
