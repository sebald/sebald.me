'use client';

import { useLayoutEffect, useState } from 'react';

import {
  BACKING,
  MAX_CROP,
  NATIVE,
  type Native,
  backingFor,
  crisp,
  crispScale,
  fitFor,
  grownFor,
  minScaleFor,
  scaleFor,
  PHONE_ROWS,
  smallTallFor,
  tallFor,
  wholeWindowFor,
} from '../../foundations/scale';
import type { PixelsValue } from '../../providers/pixels';
import { watchPixelRatio } from './watch-pixel-ratio';

/** The room kept free around the wide stage, in CSS pixels a side */
export const STAGE_GUTTER = 24;

const UPRIGHT = '(orientation: portrait)';

/**
 * A phone on its side: too short for the menus with the browser's bars,
 * which a page cannot hide there, so the game asks to turn it upright. In
 * fullscreen there are none, and it asks only where the stage doesn't fit
 */
const SIDEWAYS =
  '(orientation: landscape) and (pointer: coarse) and (max-height: 500px)';

const SETTLED = {
  crop: 0,
  tall: false,
  turn: false,
  small: false,
  scrolls: false,
} as const;

const same = (a: PixelsValue, b: PixelsValue) =>
  a.scale === b.scale &&
  a.crop === b.crop &&
  a.tall === b.tall &&
  a.columns === b.columns &&
  a.rows === b.rows &&
  a.turn === b.turn &&
  a.small === b.small &&
  a.scrolls === b.scrolls &&
  a.crisp === b.crisp &&
  a.backing === b.backing;

let svhProbe: HTMLDivElement | null = null;
let activeScaleMounts = 0;

/**
 * The height of the small viewport, the one with the browser's bars
 * shown: it holds still while they collapse and come back on a scroll,
 * so the tall stage does not jump with them. Reuses one hidden probe so
 * resizes never mutate the DOM.
 */
const smallViewportHeight = () => {
  if (!document.body) return window.innerHeight;
  if (!svhProbe || !svhProbe.isConnected) {
    svhProbe = document.createElement('div');
    svhProbe.setAttribute('aria-hidden', 'true');
    svhProbe.style.cssText =
      'position:fixed;top:0;height:100svh;width:0;visibility:hidden;pointer-events:none;contain:strict';
    document.body.append(svhProbe);
  }
  return svhProbe.offsetHeight || window.innerHeight;
};

/**
 * The scale a stage is shown at. Held upright (the orientation, not a
 * width), the stage is as wide as the window and as tall as its small
 * viewport (`tallFor`). Otherwise 3 wherever it fits with the gutter, below
 * that whatever the window allows, snapped to the screen's device pixels
 * where that keeps the game large enough (`fitFor`, `crispScale`). `fixed`
 * pins the scale (docs, a workbench). The device pixel ratio is read again
 * on resize and when it changes (another screen, a page zoom). With
 * `tallWhenSmall` a window under `minScaleFor` gets the tall stage too, but
 * not a phone on its side, and so does one held upright, but no phone, too
 * low for the tall screens. `fill` lets it grow past 3 to that scale
 * (`grownFor`), and the tall one take the whole width. `wholeWindow` gives
 * the wide stage as many stage pixels as the window holds, at the same
 * scale. `gutter` is the room kept free around the wide stage, and with 0 all
 * of it fits, as in fullscreen; `wide` is the wide stage's native size where
 * the tall one's is another. Called outside a `Stage`, it needs what that
 * `Stage` is given, or the two measure different stages.
 */
export const useScale = (
  fixed?: number,
  native: Native = NATIVE,
  tallWhenSmall = false,
  fill?: number,
  wholeWindow = false,
  gutter = STAGE_GUTTER,
  wideNative: Native = native,
): PixelsValue => {
  const { width, height } = native;
  const { width: wideWidth, height: wideHeight } = wideNative;
  const [state, setState] = useState<PixelsValue>({
    scale: fixed ?? 1,
    ...SETTLED,
    columns: wideWidth,
    rows: wideHeight,
    crisp: false,
    backing: BACKING,
  });
  useLayoutEffect(() => {
    activeScaleMounts++;
    const size = { width, height };
    const wideSize = { width: wideWidth, height: wideHeight };
    const upright = window.matchMedia(UPRIGHT);
    const sideways = window.matchMedia(SIDEWAYS);
    const touch = window.matchMedia('(pointer: coarse)');
    const measure = () => {
      const dpr = window.devicePixelRatio || 1;
      const settle = (
        scale: number,
        rest: Omit<PixelsValue, 'scale' | 'columns' | 'crisp' | 'backing'> &
          Partial<Pick<PixelsValue, 'columns'>>,
      ) =>
        setState(previous => {
          const next = {
            scale,
            columns: width,
            ...rest,
            crisp: crisp(scale, dpr),
            backing: backingFor(scale, dpr),
          };
          return same(previous, next) ? previous : next;
        });
      const settleTall = () => {
        const { innerWidth, innerHeight } = window;
        const { scale, rows } = smallTallFor(
          innerWidth,
          innerHeight,
          dpr,
          size,
        );
        settle(scale, { ...SETTLED, tall: true, rows, scrolls: true });
      };
      if (fixed) {
        settle(fixed, { ...SETTLED, columns: wideWidth, rows: wideHeight });
        return;
      }
      if (upright.matches) {
        const tallest = (filled: boolean) =>
          tallFor(
            window.innerWidth,
            smallViewportHeight(),
            3,
            dpr,
            size,
            filled,
          );
        // Upright, but no phone: a window a screen's words may not fit. The
        // same windows with `fill`, whose wider stage has fewer rows
        if (
          tallWhenSmall &&
          !touch.matches &&
          tallest(false).rows < PHONE_ROWS
        ) {
          settleTall();
          return;
        }
        const tall = tallest(fill !== undefined);
        settle(tall.scale, { ...SETTLED, tall: true, rows: tall.rows });
        return;
      }
      // Fullscreen, the stage has the screen to itself: no gutter, and no
      // page to scroll, so all of it fits, uncropped, down to the smallest
      // scale: a phone on its side can play where the screen is high enough
      const full = document.fullscreenElement !== null;
      const free = full ? 0 : gutter;
      // Without the page's scrollbar, which `innerWidth` counts
      const across = full
        ? window.innerWidth
        : document.documentElement.clientWidth;
      // The gutter has room for a scrollbar; without one the scale has to
      // leave it, or the page scrolls sideways
      const room = {
        width: free === 0 ? across : window.innerWidth - free * 2,
        height: window.innerHeight - free * 2,
      };
      const wide = (scale: number, crop: number) =>
        wholeWindow
          ? {
              crop: 0,
              ...wholeWindowFor(across, smallViewportHeight(), scale, wideSize),
            }
          : { crop, columns: wideWidth, rows: wideHeight };
      const grown =
        fill === undefined
          ? null
          : grownFor(room.width, room.height, fill, dpr, wideSize);
      if (grown !== null) {
        settle(grown, { ...SETTLED, ...wide(grown, 0) });
        return;
      }
      const min = minScaleFor(wideSize);
      const fit =
        free === 0
          ? {
              scale: crispScale(
                scaleFor(room.width, room.height, 3, wideSize),
                dpr,
                min,
              ),
              crop: 0,
            }
          : fitFor(room.width, room.height, 3, dpr, wideSize, MAX_CROP, min);
      const small = fit.scale < min;
      if (small && tallWhenSmall && !sideways.matches) {
        settleTall();
        return;
      }
      const scale = Math.max(min, fit.scale);
      settle(scale, {
        ...wide(scale, fit.crop),
        tall: false,
        turn: sideways.matches && (!full || small),
        small,
        scrolls: false,
      });
    };
    measure();
    const unwatch = watchPixelRatio(measure);
    window.addEventListener('resize', measure);
    upright.addEventListener('change', measure);
    sideways.addEventListener('change', measure);
    document.addEventListener('fullscreenchange', measure);
    // The page's scrollbar comes and goes without a resize of the window
    const page =
      wholeWindow || gutter === 0 ? new ResizeObserver(measure) : null;
    page?.observe(document.documentElement);
    return () => {
      page?.disconnect();
      document.removeEventListener('fullscreenchange', measure);
      window.removeEventListener('resize', measure);
      upright.removeEventListener('change', measure);
      sideways.removeEventListener('change', measure);
      unwatch();
      if (--activeScaleMounts === 0 && svhProbe) {
        svhProbe.remove();
        svhProbe = null;
      }
    };
  }, [
    fixed,
    width,
    height,
    tallWhenSmall,
    fill,
    wholeWindow,
    gutter,
    wideWidth,
    wideHeight,
  ]);
  return state;
};
