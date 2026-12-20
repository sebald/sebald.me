import { cva } from '../../utils/styles';
import { PORTRAIT_PLACE } from '../portrait/portrait.styles';

export const speechBubble = {
  root: cva({
    base: 'relative m-0 p-window text-[0.85em] leading-snug text-(--bui-paper-foreground)',
  }),
  ink: cva({ base: 'absolute inset-0 bg-(--bui-ink)' }),
  paper: cva({ base: 'absolute inset-(--px)' }),
  tailInk: cva({ base: 'absolute h-(--px) bg-(--bui-ink)' }),
  tailPaper: cva({ base: 'absolute bg-(--bui-paper)' }),
  text: cva({ base: ['relative', PORTRAIT_PLACE] }),
};
