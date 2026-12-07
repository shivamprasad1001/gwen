import { test, expect } from '@playwright/test';

test('send, stream, and stop flow on /chat', async ({ page }) => {
  await page.route('**/api/sessions', async (route) => {
    await route.fulfill({ json: { sessions: [] } });
  });

  await page.route('**/api/suggestions', async (route) => {
    await route.fulfill({ json: { suggestions: ['Tell me more?', 'Tech stack?', 'Contact?'] } });
  });

  await page.route('**/api/chat/stream', async (route) => {
    const body = [
      'event: meta\ndata: {"session_id":"s1","message_id":"m1","sources":[{"source":"projects.md","section":"OrchestratorFlow","score":0.9}]}\n\n',
      'event: delta\ndata: {"text":"OrchestratorFlow achieved 88% success rate."}\n\n',
      'event: done\ndata: {"provider":"gemini"}\n\n',
    ].join('');
    await route.fulfill({
      status: 200,
      contentType: 'text/event-stream',
      body,
    });
  });

  await page.goto('/chat');
  const input = page.getByPlaceholder("Ask about Shivam's RL research, GitHub repos, or availability...");
  await input.fill('Tell me about OrchestratorFlow');
  await input.press('Enter');

  await expect(page.getByText('OrchestratorFlow achieved 88% success rate.')).toBeVisible();
  await expect(page.getByText('projects')).toBeVisible();
});
