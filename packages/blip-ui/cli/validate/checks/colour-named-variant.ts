import type { Check } from '../check.ts';
import { at } from '../helpers.ts';

const COLOURS =
  /^(?:red|orange|yellow|gold|green|blue|purple|pink|white|black|gr[ae]y|cyan|teal)$/i;

/** F-COLOUR-2: a component's variant asked for by colour (`variant="yellow"`) */
export default {
  name: 'colour-named-variant',
  run: context =>
    context.elements
      .filter(el => el.blip)
      .flatMap(el => {
        const variant = context.value(el, 'variant');
        return typeof variant === 'string' && COLOURS.test(variant)
          ? [
              at(
                el,
                `variant="${variant}" asks for a colour: a variant names a role (primary, secondary), and the game’s palette decides its colour.`,
              ),
            ]
          : [];
      }),
} satisfies Check;
