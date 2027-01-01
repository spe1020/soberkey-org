import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GuestApp } from './GuestApp';
import { MEETINGS } from './meetings';

const connection = vi.fn();
const storage = vi.fn(() => {
  throw new Error('storage disabled');
});

describe('guest entry', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
    vi.stubGlobal('WebSocket', connection);
    vi.stubGlobal('XMLHttpRequest', connection);
    vi.stubGlobal('fetch', connection);
    vi.stubGlobal('localStorage', { getItem: storage, setItem: storage, removeItem: storage });
    vi.stubGlobal('sessionStorage', { getItem: storage, setItem: storage, removeItem: storage });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('lists meetings with a fallback link, with no connection or storage', () => {
    render(<GuestApp />);

    for (const meeting of MEETINGS) {
      expect(screen.getByRole('link', { name: meeting.link.label })).toHaveAttribute('href', meeting.link.href);
      expect(screen.getByRole('link', { name: meeting.fallback.label })).toHaveAttribute('href', meeting.fallback.href);
    }
    expect(connection).not.toHaveBeenCalled();
    expect(storage).not.toHaveBeenCalled();
  });

  it('reaches crisis help in one tap', () => {
    render(<GuestApp />);

    fireEvent.click(screen.getByRole('link', { name: 'Need help now?' }));

    expect(screen.getByRole('link', { name: 'Call 988' })).toHaveAttribute('href', 'tel:988');
    expect(screen.getByRole('link', { name: 'Call 911' })).toHaveAttribute('href', 'tel:911');
    expect(screen.getByRole('link', { name: 'Need help now?' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Back to meetings' })).toHaveAttribute('href', '/');
    expect(connection).not.toHaveBeenCalled();
  });

  it('names the help page and focuses its heading', () => {
    render(<GuestApp />);

    fireEvent.click(screen.getByRole('link', { name: 'Need help now?' }));

    expect(document.title).toBe('Help now - Sobrkey');
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
  });

  it('opens the help page directly', () => {
    window.history.pushState({}, '', '/help');
    render(<GuestApp />);

    expect(screen.getByRole('heading', { name: 'Help now (United States)' })).toBeInTheDocument();
  });

  it('does not serve the feed or messages', () => {
    window.history.pushState({}, '', '/messages');
    render(<GuestApp />);

    expect(screen.getByRole('heading', { name: "This page isn't available" })).toBeInTheDocument();
    expect(connection).not.toHaveBeenCalled();
  });
});
