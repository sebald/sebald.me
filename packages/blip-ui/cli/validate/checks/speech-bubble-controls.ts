import type { Check } from '../check.ts';
import { at, blip } from '../helpers.ts';

const CONTROLS_BLIP = new Set([
  'Button',
  'IconButton',
  'IconToggle',
  'Picker',
  'PickerItem',
  'PickerSetting',
  'TextField',
  'Stepper',
  'Form',
]);
const CONTROLS_TAG = new Set(['button', 'a', 'input', 'select', 'textarea']);

/** C-SPEECH-BUBBLE-3: a control inside a `SpeechBubble` */
export default {
  name: 'speech-bubble-controls',
  run: context =>
    blip(context, 'SpeechBubble').flatMap(bubble =>
      context
        .descendants(bubble)
        .filter(el =>
          el.blip ? CONTROLS_BLIP.has(el.name) : CONTROLS_TAG.has(el.name),
        )
        .map(el =>
          at(
            el,
            `A ${el.name} inside a SpeechBubble: a bubble only speaks; put the control beside it, in the screen’s window or Actions.`,
          ),
        ),
    ),
} satisfies Check;
