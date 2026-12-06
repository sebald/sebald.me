import type { Check } from '../check.ts';
import { tokensOf } from '../context.ts';
import { at, blip } from '../helpers.ts';

/** `text-*` that is not a size, an alignment, wrapping or overflow */
const NOT_COLOUR =
  /^text-(?:xs|sm|base|lg|\d?xl|left|center|right|justify|start|end|wrap|nowrap|balance|pretty|clip|ellipsis|\[[\d.]+(?:em|rem|px|%)\]|\(length:.*\))$/;

/** C-TEXT-4: a text colour class on a `Heading` or `Text` */
export default {
  name: 'text-own-colour',
  run: context =>
    blip(context, 'Heading', 'Text').flatMap(el =>
      context.classes
        .filter(c => c.element === el && c.owner === el.node)
        .flatMap(c =>
          tokensOf(c.value)
            .filter(
              t => t.utility.startsWith('text-') && !NOT_COLOUR.test(t.utility),
            )
            .map(t => ({
              ...at(
                el,
                `${t.token} colours this ${el.name} itself: its role sets its colour; for another, take a variant (variant="call", "hint").`,
              ),
              at: c.node,
              // A colour class is a fault only on a Heading or Text, named on
              // the tag, which may be on another line
              scope: 'element' as const,
            })),
        ),
    ),
} satisfies Check;
