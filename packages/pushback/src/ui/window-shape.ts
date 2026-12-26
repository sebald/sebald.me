'use client';

import { useFullscreen, usePixels, useScale } from '@sebald/blip-ui';
import { useSyncExternalStore } from 'react';

import { LEAST, shapeFor } from '../lib/shape';

const UPRIGHT = '(orientation: portrait)';

const watchUpright = (notify: () => void) => {
  const media = window.matchMedia(UPRIGHT);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
};

/**
 * What the stage is told. A phone held upright keeps its pixels whole, with
 * a margin where that takes one; only fullscreen fills its width
 */
export const useWindowStage = () => {
  const full = useFullscreen();
  const upright = useSyncExternalStore(
    watchUpright,
    () => window.matchMedia(UPRIGHT).matches,
    () => false,
  );
  return {
    // 10 is a 4K screen's
    fill: upright && !full ? undefined : 10,
    wholeWindow: true,
    gutter: 0,
    wide: LEAST,
  };
};

/** The stage's measure, for a screen that places things before it renders one */
export const useStageScale = () => {
  const { fill, wholeWindow, gutter, wide } = useWindowStage();
  return useScale(undefined, undefined, false, fill, wholeWindow, gutter, wide);
};

type Measure = Pick<ReturnType<typeof usePixels>, 'tall' | 'columns' | 'rows'>;

/** Where things stand in the window's shape; null held upright */
export const shapeOf = ({ tall, columns, rows }: Measure) =>
  !tall ? shapeFor(columns, rows) : null;

/** The same for a screen, before it renders its stage */
export const useWindowShape = () => shapeOf(useStageScale());

/** The same inside a stage */
export const useShape = () => shapeOf(usePixels());
