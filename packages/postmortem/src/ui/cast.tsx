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
