import type { Check } from '../check.ts';
import { at, blip } from '../helpers.ts';

/** C-PICKER-13: a disabled `PickerItem` without a `note` saying why */
export default {
  name: 'disabled-item-note',
  run: context =>
    blip(context, 'PickerItem')
      .filter(
        el =>
          el.attrs.has('disabled') &&
          context.value(el, 'disabled') !== false &&
          !el.attrs.has('note') &&
          !el.spread,
      )
      .map(el =>
        at(
          el,
          'This disabled PickerItem has no note: the player sees it but not why it is closed or what opens it.',
        ),
      ),
} satisfies Check;
