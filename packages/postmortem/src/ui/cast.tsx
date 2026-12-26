'use client';

import { Portrait, PortraitFallback } from '@sebald/blip-ui';

import { type Sprite, artFor } from '../assets/art';
import { PORTRAIT, TARGET_OBJECT } from '../assets/manifest';
import { type CharacterId, isPerson } from '../lib/cast';
import type { CastMember } from '../lib/incident';
import { FILL_CROP, PORTRAIT_SIZES, SpriteImage } from './sprite';
import { cn } from './styles.utils';

const initials = (name: string) =>
  name.replace(/^the /i, '').slice(0, 2).toUpperCase();

/** A tile of the cast row, `--tile` wide */
export const TILE_BOX =
  'flex size-(--tile) items-center justify-center overflow-hidden bg-(--bui-surface-light)';

type Size = keyof typeof PORTRAIT_SIZES;

/**
 * What draws a member's face: a person's portrait, an object's own
 * sprite (`TARGET_OBJECT` wide), or nothing while the art has none
 */
const faceArt = ({
  character,
}: CastMember): { sprite: Sprite; width: number } | undefined => {
  const sprite = isPerson(character)
    ? artFor(`portrait/${character}`)
    : artFor(`object/${character}`);
  if (!sprite) return undefined;
  return {
    sprite,
    width: isPerson(character) ? PORTRAIT.width : TARGET_OBJECT.width,
  };
};

/**
 * A cast member's face: their portrait from the art, an object's own
 * sprite, or their initials where the art has none yet
 */
export const Face = ({
  member,
  size = 'small',
}: {
  member: CastMember;
  size?: Size;
}) => {
  const art = faceArt(member);
  return (
    <Portrait size={size}>
      {art ? (
        <SpriteImage
          sprite={art.sprite}
          width={art.width}
          size={PORTRAIT_SIZES[size]}
        />
      ) : (
        <PortraitFallback>{initials(member.name)}</PortraitFallback>
      )}
    </Portrait>
  );
};

/**
 * A cast member's face filling a tile `--tile` wide, without a frame: the
 * art grows in whole device pixels, so the tile cuts its empty edge on a
 * phone rather than show it at half the size. Initials are drawn by CSS,
 * not as text: the name is written under the tile, so speech input and the
 * button's name agree (WCAG 2.5.3)
 */
export const FaceTile = ({
  member,
  initials: shown,
  crop = FILL_CROP,
}: {
  member: CastMember;
  initials?: string;
  /** How much of a person the tile may cut (`useFaceTile`) */
  crop?: number;
}) => {
  const art = faceArt(member);
  return (
    <span
      aria-hidden
      className={cn(TILE_BOX, 'text-[length:calc(var(--tile)*0.5)]')}
    >
      {art ? (
        <SpriteImage
          sprite={art.sprite}
          width={art.width}
          size={PORTRAIT.width}
          crop={isPerson(member.character) ? crop : undefined}
        />
      ) : (
        <span
          data-initials={shown ?? initials(member.name)}
          className="font-semibold text-(--bui-text-bright) uppercase before:content-[attr(data-initials)]"
        />
      )}
    </span>
  );
};

/** The ghost, who gives the hints */
export const GhostFace = ({ size = 'medium' }: { size?: Size }) => {
  const sprite = artFor('portrait/ghost');
  return (
    <Portrait size={size}>
      {sprite ? (
        <SpriteImage sprite={sprite} size={PORTRAIT_SIZES[size]} />
      ) : (
        <PortraitFallback>G</PortraitFallback>
      )}
    </Portrait>
  );
};

/** A name that starts a line: "The laptop" */
export const lineStart = (name: string) =>
  name.charAt(0).toUpperCase() + name.slice(1);

const bare = (name: string) => name.replace(/^the /i, '');

/** A name where room is short, as statements name them without "the": "Laptop" */
export const shortName = (name: string) => lineStart(bare(name));

/** Where the last word alone says nothing, or something else */
const CARD_NAMES: Partial<Record<CharacterId, string>> = {
  'label-maker': 'Label',
  'fruit-bowl': 'Fruit',
  'main-branch': 'Main',
  'press-release': 'Press',
};

/** On a phone's card, where eight letters already come out too small to read */
const TALL_CARD_NAMES: Partial<Record<CharacterId, string>> = {
  production: 'Prod',
  scissors: 'Snips',
  assistant: 'Robot',
  umbrella: 'Brolly',
};

/** One word for a card of the cast row: "Yoghurt", not whose it is */
export const cardName = ({ character, name }: CastMember, tall: boolean) =>
  (tall ? TALL_CARD_NAMES[character] : undefined) ??
  CARD_NAMES[character] ??
  lineStart(name.slice(name.lastIndexOf(' ') + 1));

/**
 * Each member's tag on the board and in the notes: the first letter of
 * a person's name or of an object's last word (the yoghurt, not Nadia's),
 * longer where two would read the same (Lena and Leni: LENA, LENI)
 */
export const tagsOf = (cast: readonly CastMember[]): Map<string, string> => {
  const base = (member: CastMember) =>
    (isPerson(member.character)
      ? bare(member.name)
      : (member.name.split(' ').at(-1) ?? member.name)
    ).toUpperCase();
  return new Map(
    cast.map(member => {
      const own = base(member);
      const others = cast.filter(other => other.id !== member.id).map(base);
      let n = 1;
      while (
        n < own.length &&
        others.some(other => other.slice(0, n) === own.slice(0, n))
      )
        n++;
      return [member.id, own.slice(0, n)];
    }),
  );
};
