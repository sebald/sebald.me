import type { Check } from '../check.ts';
import { at, blip } from '../helpers.ts';

/** What `Controls` may sit in: the `Stage`, and providers round its children */
const HOLDERS = new Set(['Stage', 'NotificationProvider']);

/**
 * C-STAGE-10: `Controls` written inside an element of the screen (a `div`
 * of its column, the `Screen`, a `Window`) instead of as a child of the
 * `Stage`. A game's own component round it (a provider, a fragment) is left
 * alone: what it renders into is in another file
 */
export default {
  name: 'controls-in-stage',
  run: context =>
    blip(context, 'Controls')
      .filter(el => {
        const parent = el.parent;
        if (!parent) return false;
        if (parent.blip) return !HOLDERS.has(parent.name);
        // A raw element (`div`, `section`) is the screen's own markup
        return /^[a-z]/.test(parent.name);
      })
      .map(el =>
        at(
          el,
          'Controls is inside the screen’s markup: make it a child of the Stage, after the Screen and any Notification (in the file that renders the Stage).',
        ),
      ),
} satisfies Check;
