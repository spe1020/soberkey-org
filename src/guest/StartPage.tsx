import { CHECKED_ON, MEETINGS, type Meeting } from './meetings';
import { primaryLink, textLink } from './styles';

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
      <dl className="space-y-2">
        {details.map(([term, detail]) => (
          <div key={term}>
            <dt className="font-semibold">{term}</dt>
            <dd>{detail}</dd>
          </div>
        ))}
      </dl>
      <a href={meeting.link.href} rel="noreferrer" className={primaryLink}>
        {meeting.link.label}
      </a>
      <div className="text-sm">
        <p>Link not working? Try the organizer's other page:</p>
        <a href={meeting.fallback.href} rel="noreferrer" className={textLink}>
          {meeting.fallback.label}
        </a>
        <p>If their whole site is down, choose another organizer on this page.</p>
      </div>
    </article>
  );
}

export function StartPage() {
  return (
    <>
      <div className="space-y-3">
        <h1 tabIndex={-1} className="text-3xl font-bold">Thinking about drinking less, or newly alcohol-free?</h1>
        <p>
          You can just look. Here are three places to find an online meeting run by people, not by
          Sobrkey. This page doesn't ask for your name or an account.
        </p>
        <div className="flex flex-wrap gap-x-6">
          <a href="tel:988" className={textLink}>In crisis? Call 988</a>
          <a href="tel:911" className={textLink}>In immediate danger? Call 911</a>
        </div>
      </div>

      <p className="rounded-lg border bg-muted p-4">
        These links leave Sobrkey. The organizer runs the meeting. Their website and the meeting app
        can see your internet address and anything you share, and have their own rules.
      </p>

      {MEETINGS.map((meeting) => (
        <MeetingCard key={meeting.id} meeting={meeting} />
      ))}

      <p className="text-sm">Details checked on {CHECKED_ON}. They can change.</p>
    </>
  );
}
