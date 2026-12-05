import type { Check } from '../check.ts';
import { blip, keyHandlers } from '../helpers.ts';

const OWNED = [
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Enter',
  ' ',
  'Space',
  'Spacebar',
];

/**
 * C-MENUS-AND-FORMS-1: key handling of the game's own for the arrows,
 * Enter or Space in a file with a `Picker` or a `Form`
 */
export default {
  name: 'no-own-arrow-keys',
  run: context =>
    blip(context, 'Picker', 'Form').length === 0
      ? []
      : keyHandlers(context).flatMap(({ anchor, keys }) => {
          const owned = OWNED.filter(key => keys.has(key));
          return owned.length > 0
            ? [
                {
                  anchor,
                  message: `Handles ${owned.map(k => (k === ' ' ? 'Space' : k)).join(', ')} itself: the Picker and the Form own them; useKeys is for Escape and the screen’s own keys.`,
                  tag: 'keys',
                },
              ]
            : [];
        }),
} satisfies Check;
