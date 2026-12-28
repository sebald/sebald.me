import { GROUND } from '@sebald/postmortem/lib/ground';

/** What the page's metadata and its manifest both say of the game */
export const APP = {
  name: 'Postmortem',
  description: 'A logic puzzle about small office crimes.',
  path: '/lab/postmortem',
  background: GROUND,
} as const;
