import { offScaleSpacing } from '../../../src/foundations/classes.ts';
import { SPACING } from '../../../src/foundations/pixel.ts';
import type { Check } from '../check.ts';
import { classFaults } from '../helpers.ts';

const ROLES = Object.keys(SPACING)
  .filter(role => !role.startsWith('cursor'))
  .join(', ');

/** F-SPACING-1: a padding, margin, gap or offset that is a number, not a role */
export default {
  name: 'spacing-from-roles',
  run: context =>
    classFaults(
      context,
      (_, utility) => offScaleSpacing(utility),
      token =>
        `${token} spaces by a number: take a role by what it is for (${ROLES}).`,
    ),
} satisfies Check;
