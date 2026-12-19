import { cva } from '../../utils/styles';
import { rows, stepperColumns, stepperRows } from '../parts/parts.styles';

export const formPages = {
  root: cva({
    base: [
      'grid not-tall:col-span-full not-tall:grid-cols-subgrid',
      stepperColumns,
      '*:col-span-full *:row-start-1',
    ],
  }),
  page: cva({
    base: [
      'grid content-start gap-regular not-tall:grid-cols-subgrid',
      stepperColumns,
      ...stepperRows,
      ...rows,
      'data-shut:invisible',
    ],
  }),
};
