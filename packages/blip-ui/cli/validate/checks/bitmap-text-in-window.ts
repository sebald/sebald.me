import type { Check } from '../check.ts';
import { at, blip, inside } from '../helpers.ts';

/** C-BITMAP-TEXT-2: a `BitmapText` inside a `Window` or a `TabPanel` */
export default {
  name: 'bitmap-text-in-window',
  run: context =>
    blip(context, 'BitmapText')
      .filter(el => inside(context, el, 'Window', 'TabPanel'))
      .map(el =>
        at(
          el,
          'BitmapText inside a window: it is the screen’s big word, set beside the windows, and a window’s text is its Title and Content.',
        ),
      ),
} satisfies Check;
