import { ownLayer } from '../../../src/foundations/classes.ts';
import type { Check } from '../check.ts';
import { classFaults, styleFaults } from '../helpers.ts';

/** F-LAYER-1: a z-index of the game's own instead of a `--bui-layer-*` token */
export default {
  name: 'layer-tokens',
  run: context => [
    ...classFaults(
      context,
      (_, utility) => ownLayer(utility),
      token =>
        `${token} is a layer of its own: stack over a screen by z-(--bui-layer-note), z-(--bui-layer-controls) or z-(--bui-layer-dialog).`,
    ),
    ...styleFaults(
      context,
      (key, value) =>
        key === 'zIndex' &&
        String(value) !== '1' &&
        !/^var\(--bui-layer-[a-z]+\)$/.test(String(value)),
      (_, value) =>
        `zIndex: ${value} is a layer of its own: use var(--bui-layer-note), --bui-layer-controls or --bui-layer-dialog.`,
    ),
  ],
} satisfies Check;
