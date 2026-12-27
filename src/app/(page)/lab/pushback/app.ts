import { GROUND } from '@sebald/pushback/lib/ground';

/** What the page's metadata and its manifest both say of the game */
export const APP = {
  name: 'Pushback',
  description: 'A pixel-art duel of words in a meeting room.',
  path: '/lab/pushback',
  background: GROUND,
} as const;
