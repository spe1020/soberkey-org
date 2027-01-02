import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { TestApp } from '@/test/TestApp';
import { CommentForm } from '@/components/comments/CommentForm';
import Index from './Index';

// SK-SEC-003 and 004: no "anonymous" posting and no privacy promises. All accounts are made up.

const event = vi.fn();
const post = {
  id: '2'.repeat(64), pubkey: 'b'.repeat(64), sig: '', created_at: 1700000000,
  kind: 1, content: 'A made-up post', tags: [['t', 'recovery']],
};
const query = async ([filter]: { kinds: number[]; '#t'?: string[] }[]) =>
  filter.kinds.includes(1) && filter['#t'] ? [post] : [];
const nostr = { query, group: () => ({ query }), event };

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
  });

  it('warns inside the form for a new post', () => {
    render(<TestApp><Index /></TestApp>);

    const form = screen.getByRole('group', { name: 'New post' });
    expect(within(form).getByText(warning)).toBeInTheDocument();
  });

  it('warns beside the reply box and says the reply is public', async () => {
    user = { pubkey: 'a'.repeat(64), signer: { signEvent } };
    render(<TestApp><Index /></TestApp>);

    fireEvent.click(await screen.findByRole('button', { name: /^Comment/ }));
    const box = screen.getByRole('group', { name: 'New reply' });
    expect(within(box).getByText(warning)).toBeInTheDocument();
    expect(within(box).getByRole('button', { name: 'Reply publicly' })).toBeInTheDocument();
  });

  it('warns in the second comment form too', () => {
    user = { pubkey: 'a'.repeat(64), signer: { signEvent } };
    render(<TestApp><CommentForm root={post} /></TestApp>);

    expect(screen.getByText(warning)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Comment publicly' })).toBeInTheDocument();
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
