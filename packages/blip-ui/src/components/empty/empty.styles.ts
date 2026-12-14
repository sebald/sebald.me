import { cva } from '../../utils/styles';

/**
 * Transparent: the window's parts place its lines and its menu by their
 * slots (`parts.styles.ts`), as the children of `Content` or `Actions`
 * they would be without it
 */
export const empty = {
  root: cva({ base: 'contents' }),
};
