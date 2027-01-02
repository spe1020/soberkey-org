import { readFileSync } from 'node:fs';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { generateSecretKey, getPublicKey, nip19 } from 'nostr-tools';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { startKeyPage } from './page';

/** A made-up key for each run. */
function madeUp() {
  const secret = generateSecretKey();
  const pubkey = getPublicKey(secret);
  return { nsec: nip19.nsecEncode(secret), pubkey, npub: nip19.npubEncode(pubkey) };
}

const html = readFileSync('my-key.html', 'utf8');
const connection = vi.fn();
let written: ReturnType<typeof vi.spyOn>[] = [];

function open(stored?: unknown) {
  if (stored !== undefined) {
    localStorage.setItem('nostr:login', typeof stored === 'string' ? stored : JSON.stringify(stored));
  }
  written = ['setItem', 'removeItem', 'clear'].map((name) =>
    vi.spyOn(Storage.prototype, name as 'setItem'),
  );
  document.body.innerHTML = new DOMParser().parseFromString(html, 'text/html').body.innerHTML;
  startKeyPage(document);
}
const find = () => fireEvent.click(screen.getByRole('button', { name: 'Find my saved key' }));
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const text = () => document.documentElement.outerHTML + document.title;

describe('saved key page', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', connection);
    vi.stubGlobal('WebSocket', connection);
    vi.stubGlobal('XMLHttpRequest', connection);
  });

  afterEach(() => {
    for (const spy of written) expect(spy).not.toHaveBeenCalled();
    expect(connection).not.toHaveBeenCalled();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('reads nothing before the tap, and shows no key before a second one', () => {
    const key = madeUp();
    const read = vi.spyOn(Storage.prototype, 'getItem');
    open([{ type: 'nsec', pubkey: key.pubkey, data: { nsec: key.nsec } }]);
    expect(read).not.toHaveBeenCalled();

    find();

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(key.npub.slice(0, 12));
    expect(text()).not.toContain(key.nsec);
  });

  it('shows the key as plain text, beside the warning, and hides it again', () => {
    const key = madeUp();
    open([{ type: 'nsec', pubkey: key.pubkey, data: { nsec: key.nsec } }]);
    find();

    press('Show key');

    const shown = screen.getByText(key.nsec);
    expect(shown.tagName).toBe('CODE');
    expect(shown).toHaveAttribute('translate', 'no');
    expect(shown.previousElementSibling).toHaveTextContent(/will ask you for this key/);
    expect(document.querySelector('input, textarea')).toBeNull();

    press('Hide key');
    expect(text()).not.toContain(key.nsec);
  });

  it('announces one short line, and never has the key in an announced area', () => {
    const key = madeUp();
    open([{ type: 'nsec', pubkey: key.pubkey, data: { nsec: key.nsec } }]);
    find();
    press('Show key');

    expect(screen.getByRole('status')).toHaveTextContent(/^1 account found\.$/);
    expect(screen.getByText(key.nsec).closest('[role="status"], [aria-live]')).toBeNull();
    for (const area of document.querySelectorAll('[role="status"], [aria-live]')) {
      expect(area.innerHTML).not.toContain(key.nsec);
    }
  });

  it.each(['visibilitychange', 'pagehide'])('hides the key on %s', (event) => {
    const key = madeUp();
    open([{ type: 'nsec', pubkey: key.pubkey, data: { nsec: key.nsec } }]);
    find();
    press('Show key');

    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    (event === 'pagehide' ? window : document).dispatchEvent(new Event(event));

    expect(text()).not.toContain(key.nsec);
  });

  it('copies the key, and says when it could not', async () => {
    const key = madeUp();
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error(key.nsec));
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    open([{ type: 'nsec', pubkey: key.pubkey, data: { nsec: key.nsec } }]);
    find();

    press('Copy key');
    await waitFor(() => expect(text()).toContain('Copied.'));
    expect(writeText).toHaveBeenCalledWith(key.nsec);

    press('Copy key');
    await waitFor(() => expect(text()).toContain("Copying didn't work"));
    expect(text()).not.toContain(key.nsec);
  });

  it('downloads a file that does not name the site', async () => {
    const key = madeUp();
    const blobs: Blob[] = [];
    URL.createObjectURL = vi.fn((blob: Blob) => (blobs.push(blob), 'blob:made-up'));
    URL.revokeObjectURL = vi.fn();
    const names: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      names.push(this.download);
    });
    open([{ type: 'nsec', pubkey: key.pubkey, data: { nsec: key.nsec } }]);
    find();

    press('Download as a file');

    expect(text()).toContain('Check your Downloads for the file.');
    expect(names).toEqual([`nostr-key-${key.npub.slice(0, 12)}.txt`]);
    expect(blobs[0].size).toBe(key.nsec.length + 1);
  });

  it('lists each key once and says when the saved name does not match', () => {
    const first = madeUp();
    const second = madeUp();
    open([
      { type: 'nsec', pubkey: first.pubkey, data: { nsec: first.nsec } },
      { type: 'nsec', pubkey: first.pubkey, data: { nsec: second.nsec } },
    ]);
    find();

    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2);
    expect(screen.getAllByText(/couldn't match it to the account information/)).toHaveLength(1);
  });

  it('says how to clear the browser only when every saved key was read', () => {
    const key = madeUp();
    const entry = { type: 'nsec', pubkey: key.pubkey, data: { nsec: key.nsec } };
    open([entry]);
    find();
    expect(text()).toContain("This key is still in this browser. After you've checked");
    expect(text()).toContain('remove the saved keys by clearing');
    expect(text()).toContain('checked that every key you want to keep works in another app');
  });

  it('with a key found, links the other addresses before saying how to clear', () => {
    const key = madeUp();
    open([{ type: 'nsec', pubkey: key.pubkey, data: { nsec: key.nsec } }]);
    find();

    const clearing = screen.getByText(/remove the saved keys by clearing/);
    const links = screen.getAllByRole('link', { name: /\/my-key$/ });
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      'https://sobrkey.org/my-key',
      'https://www.sobrkey.org/my-key',
      'https://soberkey-org.vercel.app/my-key',
    ]);
    for (const link of links) {
      expect(link.compareDocumentPosition(clearing) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  it('with one key it cannot read, offers no way to clear the browser', () => {
    const key = madeUp();
    open([
      { type: 'nsec', pubkey: key.pubkey, data: { nsec: key.nsec } },
      { type: 'nsec', data: { nsec: 'nsec1damaged' } },
    ]);
    find();

    expect(text()).toContain('This key is still in this browser.');
    expect(text()).toContain("Don't clear this browser's data");
    expect(text()).not.toMatch(/Before clearing|by clearing/);
  });

  it('never shows a remote signer\'s own key', () => {
    const client = madeUp();
    open([
      { type: 'bunker', pubkey: madeUp().pubkey, data: { clientNsec: client.nsec } },
      { type: 'extension', pubkey: madeUp().pubkey, data: null },
    ]);
    find();

    expect(screen.queryByRole('button', { name: 'Show key' })).toBeNull();
    expect(text()).toContain('used a remote signer');
    expect(text()).toContain('used a browser extension');
    expect(text()).not.toContain(client.nsec);
  });

  it.each([
    ['nothing saved', undefined],
    ['an empty list', []],
  ])('with %s, points to the other addresses', (_, stored) => {
    open(stored);
    find();

    expect(text()).toContain('No saved key was found here.');
    expect(text()).toContain("If you're in a private window");
    const links = screen.getAllByRole('link').map((link) => link.getAttribute('href'));
    expect(links).toEqual(
      expect.arrayContaining([
        'https://sobrkey.org/my-key',
        'https://www.sobrkey.org/my-key',
        'https://soberkey-org.vercel.app/my-key',
      ]),
    );
  });

  const marker = 'MADEUPMARKER';
  it.each([
    ['damaged storage', `{${marker}`],
    ['storage that is not a list', `"${marker}"`],
    ['a damaged key', [{ type: 'nsec', data: { nsec: `nsec1${marker.toLowerCase()}` } }]],
    ['an unknown kind of entry', [{ type: 'x-other', data: { secret: marker } }]],
    ['an empty entry', [null]],
  ])('with %s, says not to clear the browser and repeats nothing', (_, stored) => {
    const logs = (['log', 'warn', 'error', 'info', 'debug'] as const).map((name) =>
      vi.spyOn(console, name),
    );
    open(stored);
    find();

    expect(text()).toContain("Don't clear this browser's data");
    expect(text()).toContain('Check your Downloads for nostr-nsec-key.txt.');
    expect(text()).not.toContain('No saved key was found');
    expect(text().toLowerCase()).not.toContain(marker.toLowerCase());
    for (const log of logs) expect(log).not.toHaveBeenCalled();
  });

  it('says when saved data is blocked', () => {
    open();
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    find();

    expect(text()).toContain('blocking saved data');
  });

  it('is served as its own page, with its headers', () => {
    const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
    expect(config.rewrites[0]).toEqual({ source: '/my-key', destination: '/my-key.html' });
    expect(config.rewrites.at(-1).source).toBe('/(.*)');
    expect(config.headers).toHaveLength(2);
    expect(config.headers[1]).toEqual({
      source: '/my-key(.*)',
      headers: [
        { key: 'Cache-Control', value: 'no-store' },
        { key: 'X-Robots-Tag', value: 'noindex' },
      ],
    });
    expect(html).toContain("require-trusted-types-for 'script'; trusted-types 'none'");
    expect(readFileSync('public/robots.txt', 'utf8')).not.toContain('my-key');
  });
});
