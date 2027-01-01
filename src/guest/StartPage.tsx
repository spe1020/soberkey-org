import { Link } from 'react-router-dom';

import { StartPointer } from './medical';
import { CHECKED_ON, MEETINGS, type Meeting } from './meetings';
import { AccountNote } from './notices';
import { primaryLink, summary, textLink } from './styles';

function MeetingCard({ meeting }: { meeting: Meeting }) {
  const details = [
    ['Format', meeting.format],
    ['Cost', meeting.cost],
    ['Joining', meeting.joining],
    ['Can you just listen?', meeting.listening],
    ['What others see', meeting.visibility],
  ];

  return (
    <article aria-labelledby={meeting.id} className="space-y-3 rounded-lg border bg-card p-4">
      <h2 id={meeting.id} className="text-xl font-semibold">{meeting.name}</h2>
      <p>{meeting.approach}</p>
      <a href={meeting.link.href} rel="noreferrer" className={primaryLink}>
        {meeting.link.label}
      </a>
      <div className="text-sm">
        <p>Link not working? Try the organizer's main page:</p>
        <a href={meeting.fallback.href} rel="noreferrer" className={textLink}>
          {meeting.fallback.label}
        </a>
        <p>If their site is down, try another organizer on this page.</p>
      </div>
      <details>
        <summary className={summary}>Meeting details: format, listening, cameras, and rules</summary>
        <dl className="space-y-2 pt-2">
          {details.map(([term, detail]) => (
            <div key={term}>
              <dt className="font-semibold">{term}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </details>
    </article>
  );
}

export function StartPage() {
  return (
    <>
      <div className="space-y-3">
        <h1 tabIndex={-1} className="text-3xl font-bold">Thinking about your relationship with alcohol?</h1>
        <p>
          Whether you're curious about cutting back, thinking about stopping, or looking for support
          after a rough stretch, you're welcome to look around. You can read this without an account.
        </p>
        <section aria-labelledby="urgent-help">
          <h2 id="urgent-help" className="font-semibold">Urgent help in the United States</h2>
          <div className="flex flex-wrap gap-x-6">
            <a href="tel:911" className={textLink}>In immediate danger? Call 911</a>
            <a href="tel:988" className={textLink}>In crisis? Call 988</a>
          </div>
          <StartPointer />
        </section>
      </div>

      <section aria-labelledby="first-meeting" className="space-y-3">
        <h2 id="first-meeting" className="text-xl font-semibold">What to expect at a first meeting</h2>
        <p>
          It's normal to feel unsure before you join a meeting for the first time. You don't need a
          label, a diagnosis, or a lifetime promise just to show up and see how it feels.
        </p>
        <details>
          <summary className={summary}>Format, listening, cameras, and what to check before joining</summary>
          <div className="space-y-3 pt-2">
            <p>
              The options below are free online peer meetings run by independent recovery organizations,
              not by Sobrkey (some invite voluntary contributions). Check the meeting listing for the app
              you'll need and whether you can join by phone or chat.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>Listening vs. speaking:</strong> In SMART Recovery and at open A.A. meetings, you
                can just sit and listen without speaking or sharing personal details. In LifeRing, most
                meetings go around with brief check-ins; you need to be sober to speak, though people
                under the influence can observe silently with cameras off. If you plan to observe a
                LifeRing meeting with your camera off, check the listing or ask the host first.
              </li>
              <li>
                <strong>Cameras and names:</strong> Cameras are optional in many meetings, but some
                meetings require them (such as LifeRing listings labeled "Camera Required" or designated
                camera-required SMART Recovery meetings, where you can filter by "Cameras Optional").
              </li>
              <li>
                <strong>Before you click in:</strong> Read the specific meeting's listing notes for its
                camera, sign-in, and participation rules. If something isn't listed, you can ask the host
                or facilitator at the start, and if a meeting doesn't feel like a fit, it's always okay to
                leave and try another.
              </li>
            </ul>
          </div>
        </details>
      </section>

      <p className="rounded-lg border bg-muted p-4">
        These links leave Sobrkey. The organizer runs the meeting. Their website and the meeting app
        can see your internet address and anything you share, may use analytics or advertising tools,
        and have their own rules. They aren't told that you came from Sobrkey.
      </p>

      {MEETINGS.map((meeting) => (
        <MeetingCard key={meeting.id} meeting={meeting} />
      ))}

      <p>
        Looking for a doctor, therapist, withdrawal information, or someone to talk to right now?{' '}
        <Link to="/help" className={textLink}>Go to Help now</Link>
      </p>

      <div className="text-sm">
        <AccountNote />
      </div>

      <p className="text-sm">
        Details checked on {CHECKED_ON}. Organizers can change their meeting rules at any time, so
        check the specific meeting listing before joining.
      </p>
    </>
  );
}
