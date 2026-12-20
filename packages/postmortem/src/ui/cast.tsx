'use client';

import { Portrait, PortraitFallback } from '@sebald/blip-ui';

import { artFor } from '../assets/art';
import { isPerson } from '../lib/cast';
import type { CastMember } from '../lib/incident';
import { PORTRAIT_SIZES, SpriteImage } from './sprite';

const initials = (name: string) =>
  name.replace(/^the /i, '').slice(0, 2).toUpperCase();

type Size = keyof typeof PORTRAIT_SIZES;

/**
 * A cast member's face: their portrait from the art, or their initials
 * where it has none yet (the Intern, IT, the Agile Coach, Leni, objects)
 */
export const Face = ({
  member,
  size = 'small',
  initials: shown = initials(member.name),
}: {
  member: CastMember;
  size?: Size;
  initials?: string;
}) => {
  const sprite = isPerson(member.character)
    ? artFor(`portrait/${member.character}`)
    : undefined;
  return (
    <Portrait size={size}>
      {sprite ? (
        <SpriteImage sprite={sprite} size={PORTRAIT_SIZES[size]} />
      ) : (
        <PortraitFallback>{shown}</PortraitFallback>
      )}
    </Portrait>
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

/** A name that starts a line: "The Intern" */
export const lineStart = (name: string) =>
  name.charAt(0).toUpperCase() + name.slice(1);

const bare = (name: string) => name.replace(/^the /i, '');

/**
 * Each member's tag on the board and in the notes: the first letter of
 * a person's name or of an object's last word (the yoghurt, not Nadia's),
 * longer where two would read the same (Bo and the Boss: BO, BOS)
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
