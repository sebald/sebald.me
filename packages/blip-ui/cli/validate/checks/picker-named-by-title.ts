import type { Check } from '../check.ts';
import { at, blip, holds, nearest } from '../helpers.ts';

/**
 * C-PICKER-3: a `Picker` with a `label` inside a `Window` or `Dialog`, but
 * for a title screen's menu: a large `Window` with no `Title`
 */
export default {
  name: 'picker-named-by-title',
  run: context =>
    blip(context, 'Picker')
      .filter(el => {
        const home = nearest(el, 'Window', 'Dialog');
        if (!home || !el.attrs.has('label')) return false;
        return !(
          home.name === 'Window' &&
          context.value(home, 'size') === 'large' &&
          !holds(context, home, 'Title')
        );
      })
      .map(el =>
        at(
          el,
          'This Picker has a label inside a window: the window’s Title names the list; a label is only for a Picker with no window, or a title screen’s menu (Window size="large").',
        ),
      ),
} satisfies Check;
