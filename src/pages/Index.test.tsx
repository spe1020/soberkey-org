import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TestApp } from '@/test/TestApp';
import Index from './Index';

// SK-SEC-001: text from relay events is shown as text. All events are made up.

const markup = [
  'Fictional text',
  '<img src="x" onerror="window.__ran=1">',
  '<script>window.__ran=1</script>',
  '<a href="javascript:window.__ran=1">link</a>',
  '<iframe src="javascript:window.__ran=1"></iframe>',
  '<svg onload="window.__ran=1"></svg>',
].join('\n');

const base = { pubkey: 'a'.repeat(64), sig: '', created_at: 1700000000 };
const article = { ...base, id: '1'.repeat(64), kind: 30023, content: markup, tags: [['title', 'Made-up article'], ['t', 'recovery']] };
const post = { ...base, id: '2'.repeat(64), kind: 1, content: markup, tags: [['t', 'recovery']] };
const profile = {
  ...base,
  id: '3'.repeat(64),
  kind: 0,
  tags: [],
  content: JSON.stringify({ name: markup, display_name: markup, about: markup, website: 'javascript:window.__ran=1' }),
};

const query = vi.fn(async ([filter]: { kinds: number[] }[]) => {
  if (filter.kinds.includes(30023)) return [article];
  if (filter.kinds.includes(1)) return [post];
  if (filter.kinds.includes(0)) return [profile];
  return [];
});
const nostr = { query, group: () => ({ query }), event: vi.fn() };

vi.mock('@nostrify/react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@nostrify/react')>()),
  useNostr: () => ({ nostr }),
}));

function expectNoMarkupElements() {
  const found = document.body.querySelectorAll(
    'script, iframe, img[src="x"], [onerror], [onload], a[href^="javascript:"]',
  );
  expect(Array.from(found, (el) => el.outerHTML)).toEqual([]);
}

describe('text from relay events', () => {
  it('is shown as text in posts and author names', async () => {
    render(<TestApp><Index /></TestApp>);

    await waitFor(() => expect(document.body.textContent).toContain('<script>window.__ran=1</script>'));
    await waitFor(() => expect(query.mock.calls.some(([[f]]) => f.kinds.includes(0))).toBe(true));
    await waitFor(() => expect(screen.queryAllByText(/<iframe/).length).toBeGreaterThan(1));
    expectNoMarkupElements();
  });

  it('is shown as text in an open article', async () => {
    render(<TestApp><Index /></TestApp>);

    const tab = screen.getByRole('tab', { name: /articles/i });
    fireEvent.mouseDown(tab);
    fireEvent.click(await screen.findByText('Made-up article'));

    const dialog = await screen.findByRole('dialog');
    expectNoMarkupElements();
    expect(dialog.textContent).toContain(markup);
  });
});
