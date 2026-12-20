import { cva } from '../../utils/styles';

/**
 * A grid of the game's own tiles, edge to edge. Focus is the kit's frame
 * inside the cell (`bui-focus`), the exception `foundations/focus.mdx`
 * lists for a game's tiles: side by side they leave no room for a cursor.
 * It is drawn over the cell, on a layer after the game's drawing, which
 * would cover an outline of the cell's own.
 */
export const grid = {
  root: cva({ base: 'grid w-max' }),
  row: cva({ base: 'col-span-full grid grid-cols-subgrid' }),
  cell: cva({
    base: [
      'relative cursor-pointer outline-none select-none touch-manipulation [-webkit-touch-callout:none]',
      "after:pointer-events-none after:absolute after:inset-0 after:content-['']",
      'focus-visible:after:bui-focus data-current:after:bui-focus',
    ],
  }),
};
