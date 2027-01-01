import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { EmergencyText, WithdrawalSource, WithdrawalText } from './medical';
import { CHECKED_ON } from './meetings';
import { AccountNote, Outside } from './notices';
import { primaryLink, textLink, urgentLink } from './styles';

/** One kind of help. The id is a link target; scroll-mt clears the sticky header. */
function Need({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 space-y-3 rounded-lg border bg-card p-4">
      <h2 id={`${id}-title`} tabIndex={-1} className="text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function HelpPage() {
  return (
    <>
      <div className="space-y-2">
        <Link to="/" className={textLink}>Back to meetings</Link>
        <h1 tabIndex={-1} className="text-2xl font-bold leading-tight sm:text-3xl">Help now (United States)</h1>
        <p className="text-sm">
          You can read this without an account, and you don't have to know what comes next. Sobrkey
          is not a medical provider, clinic, or crisis line. The options below are grouped by what you
          might need right now, from immediate medical help to ongoing care and peer support.
        </p>
      </div>

      <Need id="medical-emergency" title="Medical emergency">
        {/* Ahead of the text, so it is on the first screen of a small phone. */}
        <a href="tel:911" className={urgentLink}>Call 911</a>
        <EmergencyText />
        {/* 988 is about two screens down on a phone. */}
        <Link to="/help#emotional-distress" className={textLink}>
          Emotional crisis? Find 988 call and text options
        </Link>
      </Need>

      <Need id="alcohol-withdrawal" title="Alcohol withdrawal — stopping or cutting down safely">
        <WithdrawalText />
        <div className="flex flex-col items-start gap-3">
          <Link to="/help#professional-treatment" className={textLink}>
            Don't have a doctor? See professional treatment options below
          </Link>
          <a href="tel:911" className={urgentLink}>Severe symptoms right now? Call 911</a>
        </div>
        <Outside>
          <WithdrawalSource />
        </Outside>
      </Need>

      <Need id="emotional-distress" title="Emotional distress or mental health crisis">
        <p>
          If you're feeling overwhelmed, scared, hopeless, or need a trained person to talk or text
          with right now, these free U.S. crisis services are open 24/7. They offer emotional
          support, not medical detox.
        </p>
        <h3 className="text-lg font-semibold">988 Suicide &amp; Crisis Lifeline</h3>
        <div className="flex flex-wrap gap-3">
          <a href="tel:988" className={primaryLink}>Call 988</a>
          <a href="sms:988" className={primaryLink}>Text 988</a>
        </div>
        <p>
          Free, 24/7 support across the United States and its territories. 988 describes its service
          as confidential, and you do not have to be having thoughts of suicide to reach out; reasons
          to connect include emotional distress and alcohol or other substance concerns.
        </p>
        <h3 className="text-lg font-semibold">Crisis Text Line</h3>
        <p>
          Free, 24/7 text support with a volunteer crisis counselor in the United States, described
          by Crisis Text Line as confidential. Text <strong>HOME</strong> to{' '}
          <strong>741741</strong> — your first message can say anything. Message and data rates may
          apply.
        </p>
        <a href="sms:741741" className={primaryLink}>Text 741741</a>
        {/* After every call and text button, since this one opens a website. */}
        <h3 className="border-t pt-3 text-lg font-semibold">988 online chat</h3>
        <Outside>
          <a href="https://988lifeline.org/get-help/" rel="noreferrer" className={textLink}>
            Find 988 online chat
          </a>
        </Outside>
      </Need>

      <Need id="professional-treatment" title="Professional treatment and medical care">
        <p>
          If you're looking for a doctor, therapist, or structured treatment program for yourself or
          someone you care about, these official U.S. resources can help you explore your options.
        </p>
        {/* The phone option comes first, so the website notices sit below it. */}
        <h3 className="text-lg font-semibold">SAMHSA National Helpline &amp; FindTreatment.gov</h3>
        <p>
          Connect with treatment and mental health referrals near you, described by USAGov as free
          and confidential help for substance-use concerns. Call <strong>1-800-662-4357</strong>{' '}
          (1-800-662-HELP), or search for a treatment facility near you on FindTreatment.gov.
        </p>
        <a href="tel:1-800-662-4357" className={primaryLink}>Call 1-800-662-4357</a>
        <Outside>
          <a href="https://findtreatment.gov/" rel="noreferrer" className={textLink}>
            Search for treatment on FindTreatment.gov
          </a>
        </Outside>
        <h3 className="border-t pt-3 text-lg font-semibold">NIAAA Alcohol Treatment Navigator</h3>
        <p>
          A guide from the National Institute on Alcohol Abuse and Alcoholism that helps adults find
          and compare professional alcohol treatment options — including programs, therapists, and
          doctors — for themselves or an adult loved one. If you're looking for help for a teen, the
          Navigator links to separate adolescent treatment resources.
        </p>
        <Outside>
          <a href="https://alcoholtreatment.niaaa.nih.gov/" rel="noreferrer" className={primaryLink}>
            Open the NIAAA Alcohol Treatment Navigator
          </a>
        </Outside>
      </Need>

      <Need id="peer-support" title="Peer support — connecting with people who understand">
        <p>
          If you're physically safe and not in crisis, listening to or talking with other people
          navigating drinking or sobriety can help. Peer mutual-help groups are run by independent
          organizations, not healthcare professionals, so they aren't the same as medical care or
          professional treatment — though many people find them helpful on their own or alongside
          professional care.
        </p>
        <Link to="/" className={primaryLink}>Explore online peer meetings</Link>
      </Need>

      <div className="space-y-3 text-sm">
        <p>
          Sobrkey does not run these services. Calls and texts may show in your phone's history and
          bill. Texts may also show on other devices that share your account. The service may see your
          phone number.
        </p>
        <AccountNote />
        <p><strong>Outside the United States?</strong> Contact your local emergency number or a local crisis helpline.</p>
        <p>Details checked on {CHECKED_ON}. Details can change.</p>
      </div>
    </>
  );
}
