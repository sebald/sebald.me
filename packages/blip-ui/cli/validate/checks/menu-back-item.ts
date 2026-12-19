import type { Check } from '../check.ts';
import { at, blip, holds, isBack } from '../helpers.ts';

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
          .filter(el => el.blip && el.name === 'Button' && isBack(el))
          .map(el =>
            at(
              el,
              'A menu’s Back is a Button beside the Picker: make it the Picker’s last PickerItem, variant="back".',
            ),
          ),
      ),
} satisfies Check;
