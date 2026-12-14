import type { Check } from '../check.ts';
import { staticValue } from '../context.ts';

/**
 * C-HOOKS-5: a `keydown` or `keyup` listener of the game's own
 * (`addEventListener`), which a dialog's layer and a focused field can't
 * hold back
 */
export default {
  name: 'no-own-key-listener',
  run: context =>
    context.calls
      .filter(
        ({ callee, node }) =>
          callee.split('.').at(-1) === 'addEventListener' &&
          /^key(?:down|up)$/.test(String(staticValue(node.arguments[0]))),
      )
      .map(({ node }) => ({
        anchor: node,
        message:
          'Listens for keys itself: useKeys or useKeydown hold back while a dialog or a focused field has them.',
        tag: 'keys',
      })),
} satisfies Check;
