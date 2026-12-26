import { cva } from '../../utils/styles';
import { PORTRAIT_PLACE } from '../portrait/portrait.styles';

export const speechBubble = {
  root: cva({
    base: 'relative m-0 p-window text-[length:min(0.85em,var(--bui-reading))] leading-snug text-(--bui-paper-foreground)',
  }),
  ink: cva({ base: 'absolute inset-0 bg-(--bui-ink)' }),
  paper: cva({ base: 'absolute inset-(--px)' }),
  tailInk: cva({ base: 'absolute bg-(--bui-ink)' }),
  tailPaper: cva({ base: 'absolute bg-(--bui-paper)' }),
  /**
   * A thumb-high row of words has its own air: no gap above it, and the
   * bubble's edge a little closer under it
   */
  text: cva({
    base: ['relative', PORTRAIT_PLACE, '*:data-[slot=actions]:-mb-related'],
  }),
};
