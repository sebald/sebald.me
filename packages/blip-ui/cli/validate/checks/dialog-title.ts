import type { Check } from '../check.ts';
import { at, blip, holds } from '../helpers.ts';

/** C-DIALOG-1: a `Dialog` without a `Title` inside it */
export default {
  name: 'dialog-title',
  run: context =>
    blip(context, 'Dialog')
      .filter(el => !holds(context, el, 'Title'))
      .map(el =>
        at(el, 'This Dialog has no Title: a screen reader names it by one.'),
      ),
} satisfies Check;
