import { fractionalPixels } from '../../../src/foundations/classes.ts';
import type { Check } from '../check.ts';
import { classFaults, styleFaults } from '../helpers.ts';

/** F-LENGTH-2: stage pixels counted in fractions, or with CSS pixels added */
export default {
  name: 'whole-stage-pixels',
  run: context => [
    ...classFaults(
      context,
      token => fractionalPixels(token),
      token =>
        `${token} is not a whole number of stage pixels: count whole ones, with no CSS pixels added.`,
    ),
    ...styleFaults(
      context,
      (_, value) => typeof value === 'string' && fractionalPixels(value),
      (key, value) =>
        `${key}: '${value}' is not a whole number of stage pixels.`,
    ),
  ],
} satisfies Check;
