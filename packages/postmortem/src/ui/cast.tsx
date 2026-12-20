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
  textless = false,
}: {
  member: CastMember;
  size?: Size;
  initials?: string;
  /**
   * Initials drawn by CSS, not as text: inside a control whose visible
   * name is written beside the face, so speech input and the control's
   * name agree (WCAG 2.5.3)
   */
  textless?: boolean;
}) => {
  const sprite = isPerson(member.character)
    ? artFor(`portrait/${member.character}`)
    : undefined;
  return (
    <Portrait size={size}>
      {sprite ? (
        <SpriteImage sprite={sprite} size={PORTRAIT_SIZES[size]} />
      ) : (
        <PortraitFallback
          data-initials={textless ? shown : undefined}
          className={
            textless ? 'before:content-[attr(data-initials)]' : undefined
          }
        >
          {textless ? null : shown}
        </PortraitFallback>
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

/** A name where room is short, as statements name them without "the": "Agile Coach" */
export const shortName = (name: string) => lineStart(bare(name));

const FACE_EM = 1.1;

/**
 * A cast member's head at the size of the text it sits in, for the
 * statements that name them; nothing for an object or where there is no
 * portrait yet, since the name is there anyway
 */
export const InlineFace = ({ member }: { member: CastMember }) => {
  const sprite = isPerson(member.character)
    ? artFor(`portrait/${member.character}`)
    : undefined;
  if (!sprite) return null;
  const { image, box } = sprite;
  const em = (n: number) => `${(n * FACE_EM) / box.width}em`;
  return (
    <span
      aria-hidden
      className="mr-[0.25em] inline-block overflow-hidden align-[-0.2em]"
      style={{
        width: em(box.width),
        height: em(box.height),
        backgroundImage: `url(${image.src})`,
        backgroundSize: `${em(image.width)} ${em(image.height)}`,
        backgroundPosition: `${em(-box.x)} ${em(-box.y)}`,
      }}
    />
  );
};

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
