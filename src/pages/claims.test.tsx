import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TestApp } from '@/test/TestApp';
import Index from './Index';

// SK-SEC-003 and 004: no "anonymous" posting and no privacy promises. All accounts are made up.

const event = vi.fn();
const nostr = { query: async () => [], group: () => ({ query: async () => [] }), event };

vi.mock('@nostrify/react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@nostrify/react')>()),
  useNostr: () => ({ nostr }),
}));

const signEvent = vi.fn(async (draft: object) => ({ ...draft, id: '1', pubkey: 'a'.repeat(64), sig: '' }));
let user: { pubkey: string; signer: { signEvent: typeof signEvent } } | undefined;

vi.mock('@/hooks/useCurrentUser', () => ({
  useCurrentUser: () => ({ user, users: user ? [user] : [] }),
}));

const warning = /Anyone can see this, including people who aren't on Sobrkey/;

function type(text: string) {
  fireEvent.change(screen.getByPlaceholderText('Share your recovery journey...'), { target: { value: text } });
}

describe('posting and privacy wording', () => {
  beforeEach(() => {
    user = undefined;
    event.mockClear();
    signEvent.mockClear();
    vi.stubGlobal('alert', vi.fn());
  });

  it('offers no anonymous mode and makes no privacy promise', () => {
    render(<TestApp><Index /></TestApp>);

    expect(screen.queryByRole('switch')).toBeNull();
    expect(document.body.textContent).not.toMatch(
      /anonym|private|confidential|secure|safe space|judgment-free|sanctuary/i,
    );
    expect(screen.getAllByText(warning).length).toBeGreaterThan(0);
  });

  it('publishes nothing for a visitor who is not signed in', () => {
    render(<TestApp><Index /></TestApp>);

    type('Fictional text');
    const button = screen.getByRole('button', { name: 'Post publicly' });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(event).not.toHaveBeenCalled();
  });

  it('publishes one post, signed by the signed-in account, and no profile', async () => {
    user = { pubkey: 'a'.repeat(64), signer: { signEvent } };
    render(<TestApp><Index /></TestApp>);

    type('Fictional text');
    fireEvent.click(screen.getByRole('button', { name: 'Post publicly' }));

    await waitFor(() => expect(event).toHaveBeenCalled());
    expect(event).toHaveBeenCalledTimes(1);
    expect(signEvent).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 1, tags: [['t', 'recovery'], ['t', 'sobrkey']] }),
    );
  });
});
