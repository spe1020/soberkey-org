/** Privacy sentences, from section 5.5 of the wording plan. */

export function AccountNote() {
  return (
    <p>
      You don't need an account. Our web host, Vercel, records visits, including internet addresses
      and the page opened. Your browser may keep this page in its history.
    </p>
  );
}

/** Goes after a link to another organization, and below any call or text button. */
export function WebsiteNotice() {
  return (
    <p className="text-sm">
      This opens another organization's website. It can see your internet address and may use
      analytics or advertising tools.
    </p>
  );
}
