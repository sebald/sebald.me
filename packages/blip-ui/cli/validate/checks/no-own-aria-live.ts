import type { Check } from '../check.ts';
import { at } from '../helpers.ts';

/** A-HOOKS-1: an `aria-live` region (or a live role) of the game's own */
export default {
  name: 'no-own-aria-live',
  run: context =>
    context.elements
      .filter(
        el =>
          el.attrs.has('aria-live') ||
          ['status', 'alert', 'log'].includes(
            String(context.value(el, 'role')),
          ),
      )
      .map(el =>
        at(
          el,
          'A live region of its own: say it through useAnnounce(), so one region speaks for the game and nothing is read twice.',
        ),
      ),
} satisfies Check;
