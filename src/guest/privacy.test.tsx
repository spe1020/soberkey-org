import { readFileSync } from 'node:fs';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { GuestApp } from './GuestApp';

const read = (file: string) => readFileSync(file, 'utf8');

describe('guest privacy', () => {
  it.each(['/', '/help'])('sends no referrer from any web link on %s', (path) => {
    window.history.pushState({}, '', path);
    const { container } = render(<GuestApp />);

    const links = [...container.querySelectorAll('a[href^="http"]')];
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link.getAttribute('rel')?.split(' ')).toContain('noreferrer');
    }
  });

  it.each(['/', '/help'])('says on %s that the host records visits', (path) => {
    window.history.pushState({}, '', path);
    const { container } = render(<GuestApp />);

    expect(container.textContent).toContain('Vercel, records visits');
    // Not to be said until the host's settings are checked.
    expect(container.textContent).not.toMatch(/cookies, ads or analytics/);
  });

  it('keeps every website notice below the call and text buttons beside it', () => {
    window.history.pushState({}, '', '/help');
    const { container } = render(<GuestApp />);

    for (const id of ['alcohol-withdrawal', 'emotional-distress', 'professional-treatment']) {
      const part = container.querySelector(`#${id}`)!;
      const all = [...part.querySelectorAll('a, p')];
      const firstNotice = all.findIndex((el) => el.textContent?.startsWith('This opens another'));
      const lastCall = all.reduce((at, el, i) => (/^(tel|sms):/.test(el.getAttribute('href') ?? '') ? i : at), -1);
      expect(lastCall).toBeGreaterThan(-1);
      expect(firstNotice).toBeGreaterThan(lastCall);
    }
  });

  it('puts a website notice with every link that leaves from the help page', () => {
    window.history.pushState({}, '', '/help');
    const { container } = render(<GuestApp />);

    const links = [...container.querySelectorAll('a[href^="http"]')];
    expect(links).toHaveLength(4);
    for (const link of links) {
      expect(link.parentElement!.nextElementSibling).toHaveTextContent(/^This opens another/);
    }
  });

  it('keeps the referrer tag in the page', () => {
    expect(read('index.html')).toContain('<meta name="referrer" content="no-referrer" />');
  });

  it('sends both headers for every address', () => {
    // The other rule is the key page's. A third, such as a looser policy, should be noticed.
    expect(JSON.parse(read('vercel.json')).headers).toHaveLength(2);
    expect(JSON.parse(read('vercel.json')).headers[0]).toEqual(
      {
        source: '/(.*)',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          {
            key: 'Content-Security-Policy',
            value:
              "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; manifest-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
          },
        ],
      },
    );
  });
});
