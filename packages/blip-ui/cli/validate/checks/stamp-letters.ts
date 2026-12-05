import type { Check } from '../check.ts';
import { at, blip, textOf } from '../helpers.ts';

const LETTERS = new Set('ADEFHILNOPSW ');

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
              `"${word}" has ${missing.join(' ')}, which the stamp’s font does not draw: only A D E F H I L N O P S W and the space.`,
            ),
          ]
        : [];
    }),
} satisfies Check;
