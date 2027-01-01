import { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';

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

/**
 * The public entry. It is deliberately outside the account, wallet, messaging
 * and relay providers: nothing here reads storage or opens a connection.
 */
export function GuestApp() {
  useDeviceTheme();

  return (
    <BrowserRouter>
      <ScrollToTop />
      <GuestLayout>
        <Routes>
          <Route path="/" element={<StartPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route
            path="*"
            element={
              <>
                <h1 className="text-3xl font-bold">This page isn't available</h1>
                <Link to="/" className={textLink}>Find a meeting</Link>
              </>
            }
          />
        </Routes>
      </GuestLayout>
    </BrowserRouter>
  );
}
