import type { Check } from '../check.ts';
import { at, blip } from '../helpers.ts';

export default {
  name: 'tablist-label',
  run: context =>
    blip(context, 'TabList')
      .filter(
        el =>
          !el.spread &&
          !el.attrs.has('aria-label') &&
          !el.attrs.has('aria-labelledby'),
      )
      .map(el =>
        at(
          el,
          'This TabList has no aria-label: a screen reader announces the tabs without saying what they switch.',
        ),
      ),
} satisfies Check;
