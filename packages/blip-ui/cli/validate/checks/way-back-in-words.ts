import type { Check } from '../check.ts';
import { at, blip, inside } from '../helpers.ts';

/** C-CONTROLS-8: a way back in `Controls` as an `IconButton` with an arrow */
export default {
  name: 'way-back-in-words',
  run: context =>
    blip(context, 'IconButton')
      .filter(
        el =>
          inside(context, el, 'Controls') &&
          context.value(el, 'icon') === 'back',
      )
      .map(el =>
        at(
          el,
          'This way back in Controls is an icon: make it a ControlsButton with the words “Back to” and the place.',
        ),
      ),
} satisfies Check;
