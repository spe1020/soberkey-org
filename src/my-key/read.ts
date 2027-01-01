/**
 * Reads the sign-ins the earlier app saved. It never writes or removes anything.
 * Nothing here may show or log an error's message: decoding a damaged key, or
 * parsing damaged storage, repeats the stored text in the error.
 */
import * as nip19 from 'nostr-tools/nip19';
import { getPublicKey } from 'nostr-tools/pure';

const STORAGE_KEY = 'nostr:login';

export interface SavedKey {
  /** The public key that belongs to the secret key. */
  npub: string;
  /** The account name stored beside the key is a different one. */
  mismatch: boolean;
}

interface Nothing {
  state: 'blocked' | 'none' | 'damaged';
}

interface Found {
  state: 'read';
  keys: SavedKey[];
  extension: boolean;
  remote: boolean;
  unreadable: boolean;
}

export type Saved = Nothing | Found;

type Entry = { type?: unknown; pubkey?: unknown; data?: { nsec?: unknown } };

function readEntries(): Entry[] | 'blocked' | 'none' | 'damaged' {
  let text: string | null;
  try {
    text = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return 'blocked';
  }
  if (text === null) return 'none';
  try {
    const value: unknown = JSON.parse(text);
    if (!Array.isArray(value)) return 'damaged';
    return value.length ? value : 'none';
  } catch {
    return 'damaged';
  }
}

function decode(entry: Entry): { nsec: string; pubkey: string } | null {
  try {
    const nsec = entry.data?.nsec;
    if (typeof nsec !== 'string') return null;
    const decoded = nip19.decode(nsec);
    if (decoded.type !== 'nsec') return null;
    return { nsec, pubkey: getPublicKey(decoded.data) };
  } catch {
    return null;
  }
}

/** What is saved, without any secret in the result. */
export function lookForKeys(): Saved {
  const entries = readEntries();
  if (typeof entries === 'string') return { state: entries };

  const keys = new Map<string, SavedKey>();
  let extension = false;
  let remote = false;
  let unreadable = false;

  for (const entry of entries) {
    if (entry?.type === 'extension') extension = true;
    // A remote signer's entry holds a throwaway key, not the person's.
    else if (entry?.type === 'bunker') remote = true;
    else if (entry?.type === 'nsec') {
      const found = decode(entry);
      if (!found) {
        unreadable = true;
        continue;
      }
      const npub = nip19.npubEncode(found.pubkey);
      keys.set(npub, { npub, mismatch: entry.pubkey !== found.pubkey });
    } else unreadable = true;
  }

  return { state: 'read', keys: [...keys.values()], extension, remote, unreadable };
}

/** Reads storage again each time, so no secret is held between actions. */
export function secretFor(npub: string): string | null {
  const entries = readEntries();
  if (typeof entries === 'string') return null;

  for (const entry of entries) {
    if (entry?.type !== 'nsec') continue;
    const found = decode(entry);
    if (found && nip19.npubEncode(found.pubkey) === npub) return found.nsec;
  }
  return null;
}
