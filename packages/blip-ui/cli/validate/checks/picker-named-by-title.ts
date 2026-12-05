import type { Check } from '../check.ts';
import { at, blip, inside } from '../helpers.ts';

/** C-PICKER-3: a `Picker` with a `label` inside a `Window` or `Dialog` */
export default {
  name: 'picker-named-by-title',
  run: context =>
    blip(context, 'Picker')
      .filter(
        el => el.attrs.has('label') && inside(context, el, 'Window', 'Dialog'),
      )
      .map(el =>
        at(
          el,
          'This Picker has a label inside a window: the window’s Title names the list; a label is only for a Picker with no window.',
        ),
      ),
} satisfies Check;
