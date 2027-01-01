import { Link } from 'react-router-dom';

import { CHECKED_ON } from './meetings';
import { primaryLink, textLink } from './styles';

const section = 'space-y-3 rounded-lg border bg-card p-4';

export function HelpPage() {
  return (
    <>
      <Link to="/" className={textLink}>Back to meetings</Link>
      <h1 tabIndex={-1} className="text-3xl font-bold">Help now (United States)</h1>

      <section className={section}>
        <h2 className="text-xl font-semibold">Emergency</h2>
        <p>
          Stopping after heavy or frequent drinking can cause alcohol withdrawal, which can become
          life-threatening. Call 911 for seizures, fever, severe confusion, hallucinations or an
          irregular heartbeat. If you think you may be in withdrawal, contact a doctor right away or
          go to an emergency room.
        </p>
        <a href="tel:911" className={primaryLink}>Call 911</a>
      </section>

      <section className={section}>
        <h2 className="text-xl font-semibold">988 Suicide &amp; Crisis Lifeline</h2>
        <p>Free, 24 hours a day. For emotional distress, including alcohol or drug concerns.</p>
        <div className="flex flex-wrap gap-3">
          <a href="tel:988" className={primaryLink}>Call 988</a>
          <a href="sms:988" className={primaryLink}>Text 988</a>
        </div>
        <p>
          <a href="https://chat.988lifeline.org/" rel="noreferrer" className={textLink}>
            Chat with 988 online
          </a>
        </p>
      </section>

      <section className={section}>
        <h2 className="text-xl font-semibold">Crisis Text Line</h2>
        <p>Text HOME to 741741. Free, 24 hours a day. Message and data rates may apply.</p>
        <a href="sms:741741" className={primaryLink}>Text 741741</a>
      </section>

      <section className={section}>
        <h2 className="text-xl font-semibold">SAMHSA National Helpline</h2>
        <p>Free, confidential referrals to treatment and mental health services near you.</p>
        <a href="tel:1-800-662-4357" className={primaryLink}>Call 1-800-662-4357</a>
        <p>
          <a href="https://findtreatment.gov/" rel="noreferrer" className={textLink}>
            Search for treatment on FindTreatment.gov
          </a>
        </p>
      </section>

      <p className="text-sm">
        Sobrkey does not run these services. Calls and texts may show in your phone's history and
        bill. Details checked on {CHECKED_ON}.
      </p>
    </>
  );
}
