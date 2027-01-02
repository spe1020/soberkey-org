import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';

export function GuestLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground [overflow-wrap:anywhere]">
      <header className="sticky top-0 z-10 border-b bg-background [overflow-wrap:normal]">
        <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-x-3 px-4 py-2">
          <Link to="/" className="flex min-h-11 items-center text-lg font-semibold">
            Sobrkey
          </Link>
          <NavLink
            to="/help"
            className="flex min-h-11 items-center rounded-md border-2 border-current px-4 font-semibold"
          >
            Need help now?
          </NavLink>
        </div>
      </header>
      <main className="mx-auto max-w-2xl space-y-4 px-4 py-4 sm:space-y-6 sm:py-6">{children}</main>
    </div>
  );
}
