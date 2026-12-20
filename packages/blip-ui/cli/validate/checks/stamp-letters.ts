import { STAMP_GLYPHS } from '../../../src/components/stamp/stamp.font.ts';
import type { Check } from '../check.ts';
import { at, blip, textOf } from '../helpers.ts';

const LETTERS = new Set(`${STAMP_GLYPHS} `);

/** C-STAMP-2: a `Stamp` word with a letter its font does not draw */
export default {
  name: 'stamp-letters',
  run: context =>
    blip(context, 'Stamp').flatMap(el => {
      const word = context.value(el, 'word') ?? textOf(el);
      if (typeof word !== 'string') return [];
      const missing = [...new Set(word.toUpperCase())].filter(
        letter => !LETTERS.has(letter),
      );
      return missing.length > 0
        ? [
            at(
              el,
              `"${word}" has ${missing.join(' ')}, which the stamp’s font does not draw: only ${[...STAMP_GLYPHS].join(' ')} and the space.`,
            ),
          ]
        : [];
    }),
} satisfies Check;
