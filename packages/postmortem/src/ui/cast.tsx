'use client';

import { Portrait } from '@sebald/blip-ui';

import { artFor } from '../assets/art';
import { PORTRAIT, sizeOf } from '../assets/manifest';
import { type CharacterId, isPerson } from '../lib/cast';
import type { CastMember } from '../lib/incident';
import { capital } from '../lib/named';
import { FILL_CROP, PORTRAIT_SIZES, SpriteImage } from './sprite';

/** A tile of the cast row, `--tile` wide */
export const TILE_BOX =
  'flex size-(--tile) items-center justify-center overflow-hidden bg-(--bui-surface-light)';

type Size = keyof typeof PORTRAIT_SIZES;

const faceArt = ({ character }: CastMember) => {
  const name = isPerson(character)
    ? (`portrait/${character}` as const)
    : (`object/${character}` as const);
  return { sprite: artFor(name), width: sizeOf(name).width };
};

export const Face = ({ member, size }: { member: CastMember; size: Size }) => (
  <Portrait size={size}>
    <SpriteImage {...faceArt(member)} size={PORTRAIT_SIZES[size]} />
  </Portrait>
);

/**
 * A cast member's face filling a tile `--tile` wide, without a frame: the
 * art grows in whole device pixels, so the tile cuts its empty edge on a
 * phone rather than show it at half the size
 */
export const FaceTile = ({
  member,
  crop = FILL_CROP,
}: {
  member: CastMember;
  /** How much of a person the tile may cut (`useFaceTile`) */
  crop?: number;
}) => (
  <span aria-hidden className={TILE_BOX}>
    <SpriteImage
      {...faceArt(member)}
      size={PORTRAIT.width}
      crop={isPerson(member.character) ? crop : undefined}
    />
  </span>
);

/** A name where room is short, as statements name them without "the": "Laptop" */
export const shortName = (name: string) => capital(name.replace(/^the /i, ''));

/** Where the last word alone says nothing, or something else */
const CARD_NAMES: Partial<Record<CharacterId, string>> = {
  'label-maker': 'Label',
  'fruit-bowl': 'Fruit',
  'main-branch': 'Main',
  'press-release': 'Press',
};

/** On a small card, a phone's or a small window's, where eight letters already come out too small to read */
const SHORT_CARD_NAMES: Partial<Record<CharacterId, string>> = {
  production: 'Prod',
  scissors: 'Snips',
  assistant: 'Robot',
  umbrella: 'Brolly',
};

/** One word for a card of the cast row: "Yoghurt", not whose it is */
export const cardName = ({ character, name }: CastMember, short: boolean) =>
  (short ? SHORT_CARD_NAMES[character] : undefined) ??
  CARD_NAMES[character] ??
  capital(name.slice(name.lastIndexOf(' ') + 1));
