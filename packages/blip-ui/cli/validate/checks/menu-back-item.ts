import type { Check } from '../check.ts';
import { at, blip, holds, textOf } from '../helpers.ts';

/** C-PICKER-4: a menu's Back as a `Button` beside the `Picker` */
export default {
  name: 'menu-back-item',
  run: context =>
    blip(context, 'Window', 'Dialog')
      .filter(
        win => holds(context, win, 'Picker') && !holds(context, win, 'Form'),
      )
      .flatMap(win =>
        context
          .descendants(win)
          .filter(
            el =>
              el.blip &&
              el.name === 'Button' &&
              /^back$/i.test(textOf(el) ?? ''),
          )
          .map(el =>
            at(
              el,
              'A menu’s Back is a Button beside the Picker: make it the Picker’s last PickerItem, variant="back".',
            ),
          ),
      ),
} satisfies Check;
