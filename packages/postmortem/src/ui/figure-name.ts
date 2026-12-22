import { artFor } from '../assets/art';
import { TARGET_POSES, type SpriteName } from '../assets/manifest';
import type { SeatType } from '../lib/board';
import { type CharacterId, isPerson } from '../lib/cast';

/** The picture of someone on the board: a person target has a pose of its own, on a seat and on the floor */
export const figureName = (
  character: CharacterId,
  isTarget: boolean,
  seat: SeatType | null,
) => {
  const posed =
    isTarget && character in TARGET_POSES
      ? (`target/${character as keyof typeof TARGET_POSES}` as const)
      : null;
  if (posed && artFor(posed)) return posed;
  return (
    isPerson(character)
      ? `token/${character}/${seat ? 'sitting' : 'standing'}`
      : `object/${character}`
  ) satisfies SpriteName;
};
