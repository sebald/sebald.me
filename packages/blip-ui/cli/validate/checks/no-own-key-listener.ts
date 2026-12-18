import type { Check } from '../check.ts';
import { keyHandlers } from '../helpers.ts';

/**
 * C-HOOKS-5: a `keydown` or `keyup` listener of the game's own
 * (`addEventListener`) that asks which key, which a dialog's layer and a
 * focused field can't hold back. One that only notices a key was pressed
 * (to unlock audio, to reset an idle timer) is left alone
 */
export default {
  name: 'no-own-key-listener',
  run: context =>
    keyHandlers(context)
      .filter(h => h.listener && h.readsKey)
      .map(({ anchor }) => ({
        anchor,
        message:
          'Listens for keys itself: useKeys or useKeydown hold back while a dialog or a focused field has them.',
        tag: 'keys',
      })),
} satisfies Check;
