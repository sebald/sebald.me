import type { ChipNote, Voice } from '@sebald/blip-ui/sound';

import { type CharacterId, isPerson, type PersonId } from '../lib/cast';
import { noise, pulse, triangle } from './sounds';

const pulsed = (
  midi: number,
  seconds: number,
  duty: 0.125 | 0.25 | 0.5,
  lilt: number[],
  volume = 0.17,
): Voice => ({ notes: [pulse(0, midi, seconds, volume, duty)], lilt });

const soft = (
  midi: number,
  seconds: number,
  lilt: number[],
  more: ChipNote[] = [],
): Voice => ({ notes: [triangle(0, midi, seconds, 0.17), ...more], lilt });

/** Everyone's own, by who they are; Leni cannot talk */
export const VOICES: Record<Exclude<PersonId, 'leni'>, Voice> = {
  // Warm, up and down
  'pm-jo': pulsed(72, 0.04, 0.5, [0, 2, 4, 2, 5, 3]),
  // Cheerful, in big steps
  'pm-piet': pulsed(67, 0.045, 0.25, [0, 4, 0, 5, 2, 7]),
  // Calm
  'pm-nadia': soft(74, 0.05, [0, 2, 3, 0, -2, 2]),
  // Dry
  'dev-sam': pulsed(65, 0.03, 0.125, [0, 1, 0, 2, -1, 1]),
  // Light and quick
  'dev-lena': pulsed(76, 0.03, 0.25, [0, 3, -2, 5, 0, 2]),
  // Round, with a rumble
  'dev-bo': soft(60, 0.06, [0, 2, 0, 3, -2, 0], [noise(0, 0.02, 0.04, 0.5)]),
  // High, like singing
  'designer-ines': pulsed(79, 0.045, 0.5, [0, 2, 7, 4, 0, 5]),
  // Low, a little sad
  'designer-theo': pulsed(62, 0.05, 0.25, [0, -1, 2, -3, 1, 0]),
  // Sharp and lively
  'designer-kim': pulsed(74, 0.035, 0.125, [0, 5, 0, 3, 7, 2]),
  // From high above, always falling
  'designer-rosa': pulsed(70, 0.055, 0.25, [0, -2, -5, 0, -3, -7]),
  // Low and slow
  boss: pulsed(55, 0.07, 0.5, [0, 1, 2, 0, -2, 0], 0.2),
  // High and quick
  intern: pulsed(83, 0.03, 0.25, [0, 4, 2, 7, 3, 5], 0.15),
  // No tune at all
  it: pulsed(58, 0.04, 0.125, [0], 0.19),
  // Always rising
  'agile-coach': soft(67, 0.07, [0, 3, 5, 7, 5, 3]),
};

export const voiceOf = (character: CharacterId): Voice | undefined =>
  isPerson(character) && character !== 'leni' ? VOICES[character] : undefined;
