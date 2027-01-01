import { fireEvent, render, screen, within } from '@testing-library/react';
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

  it('offers 911 and 988 on the start page, 911 first', () => {
    render(<GuestApp />);

    const urgent = within(screen.getByRole('region', { name: 'Urgent help in the United States' }));
    const hrefs = urgent.getAllByRole('link').map((link) => link.getAttribute('href'));
    expect(hrefs).toEqual(['tel:911', 'tel:988', '/help#alcohol-withdrawal']);
  });

  it('takes the withdrawal link to that part of the help page', () => {
    render(<GuestApp />);

    fireEvent.click(screen.getByRole('link', { name: 'Read when to talk to a doctor before stopping suddenly' }));

    expect(screen.getByRole('heading', { name: /^Alcohol withdrawal/ })).toHaveFocus();
    expect(connection).not.toHaveBeenCalled();
    expect(storage).not.toHaveBeenCalled();
  });

  it.each([
    ['/help', 'Need help now?'],
    ['/help#professional-treatment', 'Need help now?'],
    ['/', 'Sobrkey'],
  ])('goes back to the top from %s by the "%s" link', (path, name) => {
    window.history.pushState({}, '', path);
    render(<GuestApp />);
    vi.mocked(window.scrollTo).mockClear();

    fireEvent.click(screen.getByRole('link', { name }));

    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
  });

  it('goes from the emergency part to the 988 options', () => {
    window.history.pushState({}, '', '/help');
    render(<GuestApp />);

    fireEvent.click(screen.getByRole('link', { name: 'Emotional crisis? Find 988 call and text options' }));

    expect(screen.getByRole('heading', { name: 'Emotional distress or mental health crisis' })).toHaveFocus();
  });

  it('opens a part of the help page directly', () => {
    window.history.pushState({}, '', '/help#alcohol-withdrawal');
    render(<GuestApp />);

    expect(screen.getByRole('heading', { name: /^Alcohol withdrawal/ })).toHaveFocus();
  });

  it('gives a direct action for every kind of help', () => {
    window.history.pushState({}, '', '/help');
    render(<GuestApp />);

    const actions: [string, string][] = [
      ['Call 911', 'tel:911'],
      ['Severe symptoms right now? Call 911', 'tel:911'],
      ['Read about alcohol withdrawal on MedlinePlus', 'https://medlineplus.gov/ency/article/000764.htm'],
      ["Don't have a doctor? See professional treatment options below", '/help#professional-treatment'],
      ['Call 988', 'tel:988'],
      ['Text 988', 'sms:988'],
      ['Find 988 online chat', 'https://988lifeline.org/get-help/'],
      ['Text 741741', 'sms:741741'],
      ['Open the NIAAA Alcohol Treatment Navigator', 'https://alcoholtreatment.niaaa.nih.gov/'],
      ['Call 1-800-662-4357', 'tel:1-800-662-4357'],
      ['Search for treatment on FindTreatment.gov', 'https://findtreatment.gov/'],
      ['Explore online peer meetings', '/'],
    ];
    for (const [name, href] of actions) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href);
    }
  });

  it('keeps each finder and fallback in view, with the details closed', () => {
    render(<GuestApp />);

    for (const meeting of MEETINGS) {
      for (const { label } of [meeting.link, meeting.fallback]) {
        expect(screen.getByRole('link', { name: label }).closest('details')).toBeNull();
      }
      const card = screen.getByRole('article', { name: meeting.name });
      expect(card.querySelector('details')).not.toHaveAttribute('open');
      expect(card.querySelector('details')).toHaveTextContent(meeting.listening);
    }
    expect(screen.getByText(/These links leave Sobrkey/).closest('details')).toBeNull();
  });
});
