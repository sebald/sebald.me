import type { Check } from '../check.ts';
import { at, blip, isControl } from '../helpers.ts';

/** C-SPEECH-BUBBLE-3: a control inside a `SpeechBubble` */
export default {
  name: 'speech-bubble-controls',
  run: context =>
    blip(context, 'SpeechBubble').flatMap(bubble =>
      context
        .descendants(bubble)
        .filter(el => isControl(el) || (el.blip && el.name === 'Form'))
        .map(el =>
          at(
            el,
            `A ${el.name} inside a SpeechBubble: a bubble only speaks; put the control beside it, in the screen’s window or Actions.`,
          ),
        ),
    ),
} satisfies Check;
