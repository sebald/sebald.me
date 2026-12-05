import type { Check } from '../check.ts';
import { at, blip, inside } from '../helpers.ts';

/** C-CONTROLS-2: an `IconButton` or `IconToggle` in `Controls` without a `label` */
export default {
  name: 'controls-button-label',
  run: context =>
    blip(context, 'IconButton', 'IconToggle')
      .filter(
        el =>
          inside(context, el, 'Controls') &&
          !el.attrs.has('label') &&
          !el.spread,
      )
      .map(el =>
        at(
          el,
          `This ${el.name} in Controls has no label: the bar shows it beside the icon on a phone, and the aria-label alone is not seen.`,
        ),
      ),
} satisfies Check;
