import { cva } from '../../utils/styles';
import { rows, tallSteppers } from '../parts/parts.styles';

/**
 * FormPages stacked in one place, the largest sizing them, so the window
 * around keeps its size as the page turns. In a `Form` (or a `Content`)
 * they are its rows' columns, by subgrid, and each page lays its rows out
 * as the form does
 */
export const formPages = {
  root: cva({
    base: [
      'grid not-tall:col-span-full not-tall:grid-cols-subgrid',
      'tall:group-has-[[data-slot=stepper]]/content:col-span-full tall:group-has-[[data-slot=stepper]]/content:grid-cols-subgrid',
      '*:col-span-full *:row-start-1',
    ],
  }),
  page: cva({
    base: [
      'grid content-start gap-regular not-tall:grid-cols-subgrid',
      ...tallSteppers,
      ...rows,
      // Not the open one: its room kept, unseen (and inert)
      'data-shut:invisible',
    ],
  }),
};
