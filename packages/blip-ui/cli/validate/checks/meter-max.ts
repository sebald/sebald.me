import type { Check } from '../check.ts';
import { at, blip } from '../helpers.ts';

/** C-METER-1: a `Meter` of more than ten cells that is not compact */
export default {
  name: 'meter-max',
  run: context =>
    blip(context, 'Meter').flatMap(el => {
      const max = context.value(el, 'max');
      return typeof max === 'number' &&
        max > 10 &&
        context.value(el, 'size') !== 'compact'
        ? [
            at(
              el,
              `max={${max}}: more than ten cells can’t be counted at a glance; size="compact", or fewer cells.`,
            ),
          ]
        : [];
    }),
} satisfies Check;
