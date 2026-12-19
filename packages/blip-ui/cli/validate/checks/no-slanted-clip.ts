import { slantedClip } from '../../../src/foundations/classes.ts';
import type { Check } from '../check.ts';
import { classFaults, styleFaults } from '../helpers.ts';

export default {
  name: 'no-slanted-clip',
  run: context => [
    ...classFaults(
      context,
      token => slantedClip(token),
      token =>
        `${token} clips by a polygon the browser blends off the pixel grid: draw the shape in pixels.`,
    ),
    ...styleFaults(
      context,
      (key, value) => key === 'clipPath' && /polygon\(/.test(String(value)),
      () =>
        'clipPath: polygon(…) is blended off the pixel grid: draw the shape in pixels.',
    ),
  ],
} satisfies Check;
