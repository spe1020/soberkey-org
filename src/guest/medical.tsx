/*
 * NOT MEDICALLY REVIEWED. Launch is blocked until a qualified human clinician
 * signs off on all three texts here. They are kept together so that the
 * reviewed version is a text-only change to this file.
 *
 * The withdrawal text is a placeholder until someone qualified has given
 * feedback. Sources: medlineplus.gov/ency/article/000764.htm and 000944.htm.
 */
import { Link } from 'react-router-dom';

import { textLink } from './styles';

/** Help page, medical emergency. */
export function EmergencyText() {
  return (
    <p>
      If you or someone with you is in immediate danger — including{' '}
      <strong>seizures, fever, severe confusion, hallucinations</strong> (seeing, hearing, or
      feeling things that aren't there), or an <strong>irregular heartbeat</strong> — call{' '}
      <strong>911</strong> or go to the nearest emergency room right away.
    </p>
  );
}

/** Help page, alcohol withdrawal. Placeholder. */
export function WithdrawalText() {
  return (
    <p>
      <strong>Talk to a doctor before you stop or cut down.</strong> If you drink heavily or
      regularly, stopping suddenly can be dangerous. If you already feel unwell after stopping,
      contact a doctor right away or go to an emergency room. In an emergency, call 911.
    </p>
  );
}

/** Help page, where the placeholder sends a reader for more. */
export function WithdrawalSource() {
  return (
    <a href="https://medlineplus.gov/ency/article/000764.htm" rel="noreferrer" className={textLink}>
      Read about alcohol withdrawal on MedlinePlus
    </a>
  );
}

/** Start page, pointer to the withdrawal text. */
export function StartPointer() {
  return (
    <p>
      Drinking heavily or regularly?{' '}
      <Link to="/help#alcohol-withdrawal" className={textLink}>
        Read when to talk to a doctor before stopping suddenly
      </Link>
    </p>
  );
}
