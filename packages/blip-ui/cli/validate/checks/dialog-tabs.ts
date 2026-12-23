import type { Check } from '../check.ts';
import { at, blip, inside } from '../helpers.ts';

/** C-DIALOG-6: `Tabs` inside a `Dialog` */
export default {
  name: 'dialog-tabs',
  run: context =>
    blip(context, 'Tabs')
      .filter(tabs => inside(context, tabs, 'Dialog'))
      .map(tabs =>
        at(
          tabs,
          'Tabs in a Dialog are a window in a window: use a TabsDialog, which leaves its own out.',
        ),
      ),
} satisfies Check;
