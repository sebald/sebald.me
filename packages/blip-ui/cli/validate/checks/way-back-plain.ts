import type { Check } from '../check.ts';
import type { Element } from '../context.ts';
import { at, blip, LEAVES } from '../helpers.ts';

const ARROW = /^[←‹«◀⬅↩]\s*/;

// Not `textOf`, which gives up on a label with an element in it: here the
// element is what is looked for
const words = (el: Element) =>
  (el.node.children as { type: string; value?: string }[])
    .map(child => (child.type === 'JSXText' ? child.value : ''))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();

/** C-MENUS-AND-FORMS-5: a way back in the accent colour, or with an icon */
export default {
  name: 'way-back-plain',
  run: context =>
    blip(context, 'PickerItem', 'Button').flatMap(el => {
      const text = words(el);
      const variant = context.value(el, 'variant');
      if (variant !== 'back' && !LEAVES.test(text.replace(ARROW, '')))
        return [];
      if (variant === 'accent')
        return [
          at(
            el,
            'This way back is variant="accent", which marks the way on: make it variant="back".',
          ),
        ];
      const drawn =
        ARROW.test(text) ||
        context.descendants(el).some(d => d.blip && d.name === 'PixelIcon');
      return drawn
        ? [at(el, 'This way back has an icon: its words say it, leave it out.')]
        : [];
    }),
} satisfies Check;
