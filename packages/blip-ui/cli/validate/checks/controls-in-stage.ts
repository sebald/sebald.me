import type { Check } from '../check.ts';
import { at, blip } from '../helpers.ts';

const HOLDERS = new Set(['Stage', 'NotificationProvider']);

export default {
  name: 'controls-in-stage',
  run: context =>
    blip(context, 'Controls')
      .filter(el => {
        const parent = el.parent;
        if (!parent) return false;
        if (parent.blip) return !HOLDERS.has(parent.name);
        return /^[a-z]/.test(parent.name);
      })
      .map(el =>
        at(
          el,
          'Controls is inside the screen’s markup: make it a child of the Stage, after the Screen and any Notification (in the file that renders the Stage).',
        ),
      ),
} satisfies Check;
