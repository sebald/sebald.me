'use client';

import { usePixels, useScale } from '@sebald/blip-ui';

import { LEAST, shapeFor } from '../lib/shape';

/** The switch while the layout is being built: `?window` in the address */
export const IN_WINDOW =
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).has('window');

/** What the stage is told; its measure outside of it (`useStageScale`) has to match */
export const WINDOW_STAGE = {
  // 10 is a 4K screen's
  fill: 10,
  wholeWindow: true,
  gutter: 0,
  wide: LEAST,
} as const;

const NO_WINDOW: Partial<typeof WINDOW_STAGE> = {};

/** The stage's measure, for a screen that places things before it renders one */
export const useStageScale = () => {
  const { fill, wholeWindow, gutter, wide } = IN_WINDOW
    ? WINDOW_STAGE
    : NO_WINDOW;
  return useScale(undefined, undefined, false, fill, wholeWindow, gutter, wide);
};

type Measure = Pick<ReturnType<typeof usePixels>, 'tall' | 'columns' | 'rows'>;

/** Where things stand in the window's shape; null held upright, or switched off */
export const shapeOf = ({ tall, columns, rows }: Measure) =>
  IN_WINDOW && !tall ? shapeFor(columns, rows) : null;

/** The same for a screen, before it renders its stage */
export const useWindowShape = () => shapeOf(useStageScale());

/** The same inside a stage */
export const useShape = () => shapeOf(usePixels());
