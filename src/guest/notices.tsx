/** Privacy sentences, from section 5.5 of the wording plan. */
import type { ReactNode } from 'react';

export function AccountNote() {
  return (
    <p>
      You don't need an account. Our web host, Vercel, records visits, including internet addresses
      and the page opened. Your browser may keep this page in its history.
    </p>
  );
}

/** A link to another organization with its notice, kept visibly together. */
export function Outside({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-1">
      <div>{children}</div>
      <WebsiteNotice />
    </div>
  );
}

/** Goes after a link to another organization, and below any call or text button. */
function WebsiteNotice() {
  return (
    <p className="text-sm">
      This opens another organization's website. It can see your internet address and may use
      analytics or advertising tools.
    </p>
  );
}
