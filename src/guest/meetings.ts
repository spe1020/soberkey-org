export const CHECKED_ON = 'January 1, 2027';

export interface Meeting {
  id: string;
  name: string;
  approach: string;
  format: string;
  cost: string;
  joining: string;
  listening: string;
  visibility: string;
  link: { href: string; label: string };
  fallback: { href: string; label: string };
}

/**
 * Every statement here comes from the organizer's own pages on CHECKED_ON.
 * What a source left open tells the visitor to check, rather than guessing.
 */
export const MEETINGS: Meeting[] = [
  {
    id: 'lifering',
    name: 'LifeRing Secular Recovery',
    approach:
      'Secular peer meetings focused on sobriety and directing your own recovery. If you\'re just curious about how LifeRing works, LifeRing 101 ("Introduction to LifeRing") welcomes members, family, friends, and anyone wanting to learn more.',
    format:
      'Online on Zoom, with some chat-only meetings (no audio or video needed) and phone dial-in described as an option. Most meetings follow a "How Was Your Week" check-in where people share a first name and talk about their week; sharing recovery time is optional.',
    cost: 'Free. Voluntary contributions are accepted.',
    joining:
      'Open to the public with no LifeRing registration or sign-up. Some Focus meetings are for specific groups, so check the listing label (such as "All Are Welcome"), and check the listing or ask the convenor about any Zoom sign-in or age guidelines.',
    listening:
      'LifeRing asks participants to have a desire to be sober, and you must be sober to speak or respond verbally. If you are under the influence of alcohol or non-medically indicated drugs, you may attend silently with your camera off (LifeRing asks that you identify yourself in chat and say if you\'d like to talk with members afterward, if available). If you are sober and prefer only to listen, let the convenor know when you join. Visitors who are not in recovery are asked to introduce themselves and explain why they are there.',
    visibility:
      'LifeRing suggests changing your screen name and keeping your camera off if you have concerns about being seen or recognized, though some meetings are labeled "Camera Required" and require everyone to stay visible on video. Check the listing label or ask the convenor before joining, especially if you plan to attend camera-off. Recording, screenshots, and photos are prohibited by LifeRing\'s rules (though no rule can guarantee what another attendee does). Mute when not speaking, keep the meeting from being seen or overheard by others nearby, don\'t display or consume addictive substances, and avoid smoking or vaping on camera. If you plan to phone in, ask the convenor whether dial-in is available and whether your phone number is shown.',
    link: {
      href: 'https://meetings.lifering.org/meetings/?scope=only',
      label: 'See LifeRing meeting times',
    },
    fallback: { href: 'https://lifering.org/', label: 'LifeRing main site' },
  },
  {
    id: 'smart',
    name: 'SMART Recovery',
    approach:
      'Peer meetings guided by trained facilitators, focused on practical tools for changing drinking or other addictive behaviors.',
    format:
      'Most online meetings use Zoom, with some on Microsoft Teams or similar services, offering voice and chat. Typical meetings run about 90 minutes: a check-in on your week, a discussion or SMART tool exercise, and a checkout.',
    cost: 'Free.',
    joining:
      'Open a listing in the SMART meeting finder and look for a Join Now button, or scroll to the meeting notes for instructions. Check the listing notes for any sign-in or app steps before joining.',
    listening:
      'Yes. Speaking is always voluntary and you don\'t have to share personal information. Many people choose to just listen during their first meeting.',
    visibility:
      'Cameras remain optional in most online meetings, though some local online meetings now require cameras and are marked in the finder (you can filter by "Cameras Optional"). You can use a first name or an alias when introducing yourself. Check your Zoom or Teams settings beforehand to see what screen name others will see, and check the listing or ask the facilitator about recording rules.',
    link: {
      href: 'https://smartrecovery.org/meeting',
      label: 'Find a SMART Recovery meeting',
    },
    fallback: { href: 'https://smartrecovery.org/', label: 'SMART Recovery main site' },
  },
  {
    id: 'aa',
    name: 'Online Intergroup of Alcoholics Anonymous',
    approach:
      'An international directory of independent online A.A. groups, with meetings across time zones and styles.',
    format:
      'Varies by group; each group chooses its own platform and format. Depending on the group, a meeting may include a reading, a moment of silence, or the Serenity Prayer.',
    cost: 'Free. A.A. membership has no dues or fees and attending costs nothing; groups usually take a voluntary collection during the meeting.',
    joining:
      'Steps vary by group, so check the meeting listing before joining. Website age policy: The Online Intergroup website is intended for people 18 and older; minors (generally under 18, depending on where you live) need a parent or guardian to read and agree to the site\'s terms, give permission, and directly supervise their use of the site. Check individual group listings for any group-specific guidelines.',
    listening:
      'Yes. You can just sit and listen, and you don\'t have to identify yourself (though the chair may invite newcomers to say hello if they\'d like). Anyone interested in A.A. may observe an Open meeting; Closed meetings are for A.A. members or people with a drinking problem who want to stop. If you\'re unsure, choose a listing marked Open.',
    visibility:
      'Each group sets its own guidelines for cameras, screen names, and recording. Check the meeting listing or ask the group\'s host before joining.',
    link: {
      href: 'https://aa-intergroup.org/meetings/',
      label: 'Search online A.A. meetings',
    },
    fallback: { href: 'https://www.aa.org/find-aa', label: 'A.A. help finding meetings' },
  },
];
