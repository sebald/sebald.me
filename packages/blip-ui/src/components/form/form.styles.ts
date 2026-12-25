import { cva } from '../../utils/styles';
import { rows, stepperColumns, stepperRows } from '../parts/parts.styles';

export const form = {
  root: cva({
    base: [
      'm-0 grid gap-regular not-tall:grid-cols-subgrid',
      stepperColumns,
      ...stepperRows,
      ...rows,
    ],
  }),
  // It takes the width the rows make and wraps in it (`inline-size`), so a
  // long sentence never makes the window jump wider as it appears. The bar
  // tells it from a `FieldError` without the colour
  error: cva({
    base: [
      'm-0 ml-cursor-column border-l-[length:var(--bui-px)] border-(--bui-danger) pl-regular text-(--bui-danger-light)',
      '[contain:inline-size]',
    ],
  }),
};
