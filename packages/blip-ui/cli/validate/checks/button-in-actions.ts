import type { Check } from '../check.ts';
import { at, blip, nearest } from '../helpers.ts';

/** C-BUTTON-4: a window's or dialog's `Button` outside an `Actions` */
export default {
  name: 'button-in-actions',
  run: context =>
    blip(context, 'Button')
      .filter(el => {
        // The nearest Actions, Window or Dialog decides
        const around = nearest(el, 'Actions', 'Window', 'Dialog');
        return around !== null && around.name !== 'Actions';
      })
      .map(el =>
        at(
          el,
          'This Button is in a window but in no Actions, which sets its place, its spacing and the cursor’s room.',
        ),
      ),
} satisfies Check;
