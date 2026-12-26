import {
  TEXT_SIZES,
  offScaleText,
  unlimited,
} from '../../../src/foundations/classes.ts';
import type { Check } from '../check.ts';
import { classFaults, styleFaults } from '../helpers.ts';

const SCALE = TEXT_SIZES.map(size => `${size}em`).join(', ');

/** F-TEXT-1: a text size off the scale (0.75, 0.85, 1 and 2em) */
export default {
  name: 'text-size-scale',
  run: context => [
    ...classFaults(
      context,
      (_, utility) => offScaleText(utility),
      token =>
        `${token} is off the text scale: size text at ${SCALE} (Text size="small", Heading).`,
    ),
    ...styleFaults(
      context,
      (key, value) =>
        key === 'fontSize' &&
        !(TEXT_SIZES as readonly string[]).includes(
          unlimited(String(value)).replace(/em$/, ''),
        ),
      (_, value) =>
        `fontSize: ${JSON.stringify(value)} is off the text scale: ${SCALE}.`,
    ),
  ],
} satisfies Check;
