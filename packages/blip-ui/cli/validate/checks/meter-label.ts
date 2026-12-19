import type { Check } from '../check.ts';
import { at, blip } from '../helpers.ts';

/** A-METER-1: a `Meter` with no name, not hidden either */
export default {
  name: 'meter-label',
  run: context =>
    blip(context, 'Meter')
      .filter(
        el =>
          !el.spread &&
          !el.attrs.has('aria-label') &&
          !el.attrs.has('aria-labelledby') &&
          context.value(el, 'aria-hidden') !== true &&
          context.value(el, 'aria-hidden') !== 'true',
      )
      .map(el =>
        at(
          el,
          'This Meter has no aria-label: a screen reader reads its cells without saying what they count.',
        ),
      ),
} satisfies Check;
