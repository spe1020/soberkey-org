/**
 * Draws the key page. Every value goes in with textContent, never into a form
 * field or markup, and every handler catches its own errors with fixed text.
 */
import { lookForKeys, secretFor, type Saved, type SavedKey } from './read';

/** The old app answered at each of these, and each has its own saved data. */
const ADDRESSES = ['sobrkey.org', 'www.sobrkey.org', 'soberkey-org.vercel.app'];

const UNREADABLE = "Something is saved here that this page can't read.";
const CHECK_DOWNLOADS = 'Check your Downloads for nostr-nsec-key.txt.';

const FAILED = "That didn't work. Don't clear this browser's data: your key may still be in it.";

export function startKeyPage(page: Document) {
  const find = page.getElementById('find')!;
  const result = page.getElementById('result')!;
  /** The one area a screen reader announces. It never holds anything saved. */
  const status = page.getElementById('status')!;
  /** Takes every shown key off the page. */
  const hiders: (() => void)[] = [];
  const hideAll = () => hiders.forEach((hide) => hide());

  page.addEventListener('visibilitychange', () => {
    if (page.visibilityState === 'hidden') hideAll();
  });
  page.defaultView?.addEventListener('pagehide', hideAll);

  function element<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = '') {
    const node = page.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function button(label: string, act: () => void | Promise<void>) {
    const node = element('button', label);
    node.type = 'button';
    node.addEventListener('click', async () => {
      try {
        await act();
      } catch {
        status.textContent = FAILED;
      }
    });
    return node;
  }

  function account({ npub, mismatch }: SavedKey) {
    const box = element('section', '', 'account');
    box.append(element('h2', `Account ${npub.slice(0, 12)}…${npub.slice(-6)}`));
    if (mismatch) {
      box.append(
        element('p', "This key belongs to the account shown above. We couldn't match it to the account information saved here."),
      );
    }

    const note = element('p');
    note.setAttribute('aria-live', 'polite');
    const shown = element('div');
    const show = button('Show key', () => (shown.firstChild ? hide() : reveal()));

    function hide() {
      shown.replaceChildren();
      show.textContent = 'Show key';
    }

    function reveal() {
      const secret = secretFor(npub);
      if (!secret) {
        note.textContent = FAILED;
        return;
      }
      const key = element('code', secret, 'key');
      key.setAttribute('translate', 'no');
      shown.replaceChildren(
        element('p', 'Nobody from Sobrkey will ask you for this key, or for a screenshot of it.', 'warning'),
        key,
      );
      show.textContent = 'Hide key';
    }

    hiders.push(hide);

    const copy = button('Copy key', async () => {
      try {
        const secret = secretFor(npub);
        if (!secret) throw new Error();
        await page.defaultView!.navigator.clipboard.writeText(secret);
        note.textContent = 'Copied. Paste it into a password manager, then check that it saved.';
      } catch {
        note.textContent = "Copying didn't work. Use Show key and copy it yourself.";
      }
    });

    const download = button('Download as a file', () => {
      const secret = secretFor(npub);
      if (!secret) {
        note.textContent = FAILED;
        return;
      }
      const url = URL.createObjectURL(new Blob([`${secret}\n`], { type: 'text/plain' }));
      const link = element('a');
      link.href = url;
      // No site name: the file can be seen in Downloads and in a cloud drive.
      link.download = `nostr-key-${npub.slice(0, 12)}.txt`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30_000);
      note.textContent = 'Check your Downloads for the file. Downloads can sync to a cloud drive, so move it somewhere safe.';
    });

    const actions = element('div', '', 'actions');
    actions.append(copy, show, download);
    box.append(actions, note, shown);
    return box;
  }

  function otherPlaces() {
    const box = element('div');
    box.append(
      element('p', 'Open this page in the same browser you used before, not inside an email or chat app.'),
      element('p', "If you're in a private window, try a regular window in the same browser."),
      element('p', 'Also look in your Downloads for a file called nostr-nsec-key.txt. The old sign-up had you download it.'),
      element('p', 'Safari can delete a site\'s saved data after seven days of Safari use without a tap on that site, so don\'t wait.'),
      element('p', 'The old site ran at more than one address, and each keeps its own data. Also try:'),
    );
    box.append(otherAddresses());
    return box;
  }

  function otherAddresses() {
    const list = element('ul', '', 'addresses');
    for (const host of ADDRESSES.filter((a) => a !== page.location.hostname)) {
      const link = element('a', `${host}/my-key`, 'action');
      link.href = `https://${host}/my-key`;
      link.rel = 'noreferrer';
      const item = element('li');
      item.append(link);
      list.append(item);
    }
    return list;
  }

  const NOTHING_TO_LIST = {
    blocked: ["This browser is blocking saved data, so the page can't look. Try outside private browsing, or allow this site to save data. Don't clear anything.", 'warning'],
    damaged: [`${UNREADABLE} Don't clear this browser's data: your key may still be in it. ${CHECK_DOWNLOADS}`, 'warning'],
    none: ['No saved key was found here.', ''],
  };

  function draw(saved: Saved): HTMLElement[] {
    if (saved.state !== 'read') {
      const [text, className] = NOTHING_TO_LIST[saved.state];
      const message = element('p', text, className);
      return saved.state === 'none' ? [message, otherPlaces()] : [message];
    }

    const parts: HTMLElement[] = saved.keys.map(account);
    if (saved.unreadable) {
      parts.push(element('p', `${UNREADABLE} Don't clear this browser's data: a key may still be in it. ${CHECK_DOWNLOADS}`, 'warning'));
    }
    if (saved.extension) {
      parts.push(element('p', 'An account here used a browser extension. Its key is in the extension, not on this site.'));
    }
    if (saved.remote) {
      parts.push(element('p', 'An account here used a remote signer. Its key is in that signer app, not on this site.'));
    }
    if (saved.keys.length) {
      // Browsers can clear these addresses together, so they come before how to clear.
      parts.push(
        element('p', 'The old site ran at more than one address, and each keeps its own keys. Look at these too before you clear anything, because clearing one can also clear another:'),
        otherAddresses(),
      );
      const still = saved.keys.length === 1 ? 'This key is still in this browser.' : 'These keys are still in this browser.';
      // No way to clear is offered while something here can't be read: it may be a key.
      const clearing = saved.unreadable
        ? ''
        : " After you've checked that every key you want to keep works in another app, you can remove the saved keys by clearing this site's data in your browser settings. This also removes the wallet connection and messages saved here.";
      parts.push(element('p', still + clearing));
    } else if (!saved.unreadable) {
      parts.push(element('p', 'No saved key was found here.'), otherPlaces());
    }
    return parts;
  }

  find.addEventListener('click', () => {
    try {
      hideAll();
      hiders.length = 0;
      status.textContent = '';
      const saved = lookForKeys();
      result.replaceChildren(...draw(saved));
      const count = saved.state === 'read' ? saved.keys.length : 0;
      status.textContent = count ? `${count} ${count === 1 ? 'account' : 'accounts'} found.` : 'No key to show. See below.';
    } catch {
      result.replaceChildren();
      status.textContent = FAILED;
    }
  });
}
