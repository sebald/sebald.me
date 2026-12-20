'use client';

import { Portrait, PortraitFallback } from '@sebald/blip-ui';

import type { CastMember } from '../lib/incident';

const initials = (name: string) =>
  name.replace(/^the /i, '').slice(0, 2).toUpperCase();

/**
 * A cast member's face: initials until Track C's portraits land
 * (`artFor('portrait/…')`), named in the text beside it
 */
export const Face = ({ member }: { member: CastMember }) => (
  <Portrait size="small">
    <PortraitFallback>{initials(member.name)}</PortraitFallback>
  </Portrait>
);

/** A name that starts a line: "The Intern" */
export const lineStart = (name: string) =>
  name.charAt(0).toUpperCase() + name.slice(1);

const bare = (name: string) => name.replace(/^the /i, '');

/**
 * Each member's tag on the board and in the notes: the first letter, or
 * the first two where two names share it (Bo and the Boss)
 */
export const tagsOf = (cast: readonly CastMember[]): Map<string, string> => {
  const first = (member: CastMember) => bare(member.name).charAt(0).toUpperCase();
  return new Map(
    cast.map(member => {
      const clash = cast.some(
        other => other.id !== member.id && first(other) === first(member),
      );
      const name = bare(member.name);
      return [
        member.id,
        clash ? name.charAt(0).toUpperCase() + name.charAt(1) : first(member),
      ];
    }),
  );
};
