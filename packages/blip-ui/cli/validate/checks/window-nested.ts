import type { Check } from '../check.ts';
import { at, blip, inside } from '../helpers.ts';

/** C-WINDOW-7: a `Window` inside another */
export default {
  name: 'window-nested',
  run: context =>
    blip(context, 'Window')
      .filter(win => inside(context, win, 'Window'))
      .map(win =>
        at(
          win,
          'A Window inside a Window: set a description box beside its window, not in it.',
        ),
      ),
} satisfies Check;
