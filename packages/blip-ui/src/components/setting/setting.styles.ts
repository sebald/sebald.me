import { type ClassValue, cva } from '../../utils/styles';
import type { StepProps } from './setting';

export const setting = {
  root: cva({
    // The arrows a gap from the value, so even its longest stands clear
    // of them; the same in a menu and in a form
    base: 'ml-auto flex items-center gap-regular',
  }),
  /** Left or right of the value: a pixel triangle, dim at the end it cannot go past */
  step: cva({
    base: 'inline-block h-[calc(var(--bui-px)*5)] w-[calc(var(--bui-px)*3)]',
    variants: {
      points: {
        left: 'bui-point-left',
        right: 'bui-point-right',
      } satisfies Record<NonNullable<StepProps['points']>, ClassValue>,
      more: { true: '', false: 'bui-disabled' },
    },
  }),
  /** As wide as the longest value (`--bui-value-chars`, from `values`; six characters without), centred */
  value: cva({ base: 'w-[calc(var(--bui-value-chars,6)*1ch)] text-center' }),
};
