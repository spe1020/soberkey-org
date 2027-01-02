import { useEffect, useRef } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';

import { ScrollToTop } from '@/components/ScrollToTop';
import { GuestLayout } from './GuestLayout';
import { HelpPage } from './HelpPage';
import { StartPage } from './StartPage';
import { textLink } from './styles';

/** Follows the device's light or dark setting without saving anything. */
function useDeviceTheme() {
  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => document.documentElement.classList.toggle('dark', query.matches);

    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);
}

const TITLES: Record<string, string> = {
  '/': 'Sobrkey - Find a meeting or get help now',
  '/help': 'Help now - Sobrkey',
};

/**
 * Names each page. A link to one part of a page goes to that part, also when the
 * page is opened there. Any other link goes to the top and focuses the heading,
 * also a link to the page already open.
 */
function AnnouncePage() {
  const { pathname, hash, key } = useLocation();
  const previous = useRef(key);

  useEffect(() => {
    document.title = TITLES[pathname] ?? 'Page not available - Sobrkey';
    const moved = previous.current !== key;
    previous.current = key;

    const part = hash ? document.getElementById(hash.slice(1)) : null;
    if (part) {
      part.querySelector('h2')?.focus({ preventScroll: true });
      part.scrollIntoView?.();
    } else if (moved) {
      window.scrollTo(0, 0);
      document.querySelector('h1')?.focus({ preventScroll: true });
    }
  }, [pathname, hash, key]);

  return null;
}

/**
 * The public entry. It is deliberately outside the account, wallet, messaging
 * and relay providers: nothing here reads storage or opens a connection.
 */
export function GuestApp() {
  useDeviceTheme();

  return (
    <BrowserRouter>
      <ScrollToTop />
      <AnnouncePage />
      <GuestLayout>
        <Routes>
          <Route path="/" element={<StartPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route
            path="*"
            element={
              <>
                <h1 tabIndex={-1} className="text-3xl font-bold">This page isn't available</h1>
                <Link to="/" className={textLink}>Find a meeting</Link>
              </>
            }
          />
        </Routes>
      </GuestLayout>
    </BrowserRouter>
  );
}
