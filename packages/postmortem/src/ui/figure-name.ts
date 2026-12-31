import {
  BASELINE,
  SEAT_LIFT,
  TARGET_POSES,
  type SpriteName,
} from '../assets/manifest';
import type { SeatType } from '../lib/board';
import { type CharacterId, isPerson } from '../lib/cast';

/** The picture of someone on the board: a person target has a pose of its own, on a seat and on the floor */
export const figureName = (
  character: CharacterId,
  isTarget: boolean,
  seat: SeatType | null,
) => {
  if (isTarget && character in TARGET_POSES)
    return `target/${character as keyof typeof TARGET_POSES}` as const;
  return (
    isPerson(character)
      ? `token/${character}/${seat ? 'sitting' : 'standing'}`
      : `object/${character}`
  ) satisfies SpriteName;
};

/** How high Leni and the highest of the objects are drawn in their pictures, and everyone else, in stage pixels */
const DRAWN = { leniSitting: 9.5, leni: 14, object: 16, person: 28 };

/** How far the top of someone's drawing is over the lower edge of their cell */
export const headOf = (character: CharacterId, seat: SeatType | null) => {
  const lift = BASELINE + (seat === null ? 0 : SEAT_LIFT[seat]);
  if (!isPerson(character)) return lift + DRAWN.object;
  if (character !== 'leni') return lift + DRAWN.person;
  return lift + (seat ? DRAWN.leniSitting : DRAWN.leni);
};
