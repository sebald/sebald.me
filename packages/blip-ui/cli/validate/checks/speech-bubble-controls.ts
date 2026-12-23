import type { Check } from '../check.ts';
import { at, blip, isControl, nearest } from '../helpers.ts';

/** C-SPEECH-BUBBLE-3: a control inside a `SpeechBubble` that is no answer, a `Button` in its `Actions` */
export default {
  name: 'speech-bubble-controls',
  run: context =>
    blip(context, 'SpeechBubble').flatMap(bubble =>
      context
        .descendants(bubble)
        .filter(el => isControl(el) || (el.blip && el.name === 'Form'))
        .filter(
          el =>
            !(
              el.blip &&
              el.name === 'Button' &&
              nearest(el, 'Actions', 'SpeechBubble')?.name === 'Actions'
            ),
        )
        .map(el =>
          at(
            el,
            el.blip && el.name === 'Button'
              ? 'This Button is in a SpeechBubble but in no Actions, which sets its place, its spacing and the cursor’s room.'
              : `A ${el.name} inside a SpeechBubble: it holds what is said and the answers to it, Buttons in an Actions; put any other control beside it, in the screen’s window or Actions.`,
          ),
        ),
    ),
} satisfies Check;
