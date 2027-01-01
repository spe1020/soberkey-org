export const CHECKED_ON = 'January 1, 2027';

export interface Meeting {
  id: string;
  name: string;
  approach: string;
  format: string;
  cost: string;
  joining: string;
  visibility: string;
  link: { href: string; label: string };
  fallback: { href: string; label: string };
}

/** Every statement here comes from the organizer's own pages on CHECKED_ON. */
export const MEETINGS: Meeting[] = [
  {
    id: 'lifering',
    name: 'LifeRing Secular Recovery',
    approach: 'Secular peer meetings about staying sober and directing your own recovery.',
    format: 'Online on Zoom. You can also phone in. Some chat-only meetings.',
    cost: 'Free. Donations are optional.',
    joining: 'No registration. Non-members are asked to say why they are there.',
    visibility:
      'Others see the screen name you choose. The camera is optional in most meetings; some require it. Recording is not allowed.',
    link: {
      href: 'https://meetings.lifering.org/meetings/?scope=only',
      label: 'See LifeRing meeting times',
    },
    fallback: { href: 'https://lifering.org/', label: 'LifeRing main site' },
  },
  {
    id: 'smart',
    name: 'SMART Recovery',
    approach: 'Peer meetings led by trained facilitators, focused on changing addictive behavior.',
    format: 'Mostly Zoom or Microsoft Teams, with voice, chat and optional video.',
    cost: 'Free.',
    joining: 'Not stated whether you need an account. You may need the Zoom or Teams app.',
    visibility:
      'The camera is optional. Not stated whether others see your name, or whether meetings may be recorded.',
    link: {
      href: 'https://smartrecovery.org/meeting',
      label: 'Find a SMART Recovery meeting',
    },
    fallback: { href: 'https://smartrecovery.org/', label: 'SMART Recovery main site' },
  },
  {
    id: 'aa',
    name: 'Online Intergroup of Alcoholics Anonymous',
    approach: 'A directory of online A.A. groups.',
    format: 'Varies by group. Check the listing.',
    cost: 'No fee is stated. Groups rely on voluntary contributions from members.',
    joining: 'Varies by group. The website is for adults 18 and over.',
    visibility: 'Not stated. Check with the group what others will see.',
    link: {
      href: 'https://aa-intergroup.org/meetings/',
      label: 'Search online A.A. meetings',
    },
    fallback: { href: 'https://www.aa.org/find-aa', label: 'A.A. help finding meetings' },
  },
];
