import type { Check } from '../check.ts';
import { keyHandlers } from '../helpers.ts';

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
