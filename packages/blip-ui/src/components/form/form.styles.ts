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
};
