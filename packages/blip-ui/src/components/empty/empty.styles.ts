import { cva } from '../../utils/styles';

/**
 * What a list shows when it has no rows: its lines start 8 stage pixels in,
 * a cursor column like a `Picker`'s rows (only where an action follows), so
 * they line up with a menu's names and the action's cursor has its room. A
 * line wraps at a chosen measure (112 `--bui-px`, not a token) instead of
 * widening the window to its length
 */
export const empty = {
  root: cva({
    base: [
      'm-0 flex max-w-[calc(var(--bui-px)*112)] flex-col items-start gap-related',
      'has-[>[data-slot=picker]]:*:data-[slot=text]:ml-cursor-column',
      // The action under the lines is the window's choice: a section's room off them
      '*:data-[slot=picker]:mt-regular tall:*:data-[slot=picker]:self-stretch',
    ],
  }),
};
