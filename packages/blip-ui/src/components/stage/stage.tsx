'use client';

import type {
  CSSProperties,
  FocusEvent,
  PointerEvent as ReactPointerEvent,
  PropsWithChildren,
  ReactNode,
} from 'react';
import { useEffect, useRef, useState } from 'react';

import {
  NATIVE,
  type Native,
  fontSizeFor,
  scrollToShow,
} from '../../foundations/scale';
import { Announcer } from '../../providers/announcer';
import { PixelsContext, StageContext } from '../../providers/pixels';
import { stage } from './stage.styles';
import { STAGE_GUTTER, useScale } from './use-scale';
import { useSnap } from './use-snap';

/**
 * The tall stage's bar of controls along the bottom, in CSS pixels
 * (`Controls`); screens keep clear of it through `--bui-bar`, 0 elsewhere
 */
export const TALL_BAR = 52;

export interface StageProps extends PropsWithChildren {
  className?: string;
  /**
   * Inline styles for the stage (and for what shows when it is turned):
   * a game's own variables, its palette. The stage's size and scale win
   * over them
   */
  style?: CSSProperties;
  /** The stage's name for assistive technology */
  label?: string;
  /**
   * The native width in stage pixels
   * @default 320
   */
  width?: number;
  /**
   * The native height in stage pixels
   * @default 214
   */
  height?: number;
  /**
   * Fix the scale (docs, a workbench) instead of fitting the viewport.
   * Fixed, the stage is never tall and never asks to be turned
   */
  scale?: number;
  /**
   * Crop rows off the top: a number, or `fit`, the ceiling rows a short
   * window takes off (`usePixels().crop`)
   * @default 0
   */
  crop?: number | 'fit';
  /**
   * Held upright, stage pixels to move everything but the bar down by, so
   * a screen's group sits centred in the rows it does not need
   * @default 0
   */
  lift?: number;
  /**
   * The height of the bar of controls on the tall stage, in CSS pixels,
   * written to `--bui-bar` (0 on the wide one)
   * @default 52
   */
  bar?: number;
  /**
   * What a phone held sideways sees instead of the stage: the game's ask
   * to turn it upright, and a button for fullscreen if it has one. In
   * fullscreen only where the screen is too low for the stage. Without it
   * the stage is shown whatever the orientation
   */
  turned?: ReactNode;
  /**
   * What a window too small for the screens sees instead of the stage
   * (under `minScaleFor`, about 770 px wide): the game's ask for a bigger
   * window, and a button for fullscreen if the screen is big enough
   * (`fullscreenFits`). Without it the stage stays at that scale, wider
   * than the window
   */
  small?: ReactNode;
  /**
   * In a window too small for the wide stage, show the tall one instead of
   * `small`: a phone's layout, mostly higher than the window, so the page
   * scrolls and follows the focus. For a player
   * who zooms the page to read (200% on a laptop); every screen has to
   * work tall by keyboard and mouse. A phone held sideways still sees
   * `turned`
   * @default false
   */
  tallWhenSmall?: boolean;
  /**
   * Fill more of the window, and the scale the wide stage may grow to: 4 is
   * 1280 px wide where that fits, 3 as large as ever. It grows in whole
   * device pixels only, while all of it fits, so a fraction counts as the
   * step under it. Held upright the stage takes the window's whole width,
   * up to 960 px, where it would leave a margin on some phones to keep its
   * pixels whole; it then has fewer rows. Without it a stage stops at 3x
   */
  fill?: number;
  /**
   * Give the wide stage the whole window, not only its native size: the
   * scale stays what it is without it, and `usePixels().columns` and `.rows`
   * say how many stage pixels that makes, never fewer than the native size.
   * It ignores `crop`. The tall stage and a fixed `scale` stay as they are
   * @default false
   */
  wholeWindow?: boolean;
  /**
   * The room kept free around the wide stage when its scale is worked out,
   * in CSS pixels a side. With 0 the stage may reach the window's edges and
   * all of it fits, as in fullscreen: it gets smaller in a low window
   * instead of being cropped or making the page scroll
   * @default 24
   */
  gutter?: number;
  /**
   * The wide stage's native size, in stage pixels, where it is another than
   * the tall one's: with `wholeWindow` the least it has. `width` and
   * `height` are then the tall stage's alone. A wider one may get smaller
   * than 2.25x, so it is too small for its words in the same windows as one
   * of 320 (`minScaleFor`)
   */
  wide?: Native;
}

/**
 * The scaled stage every screen sits in: the native size (320 by 214)
 * times its scale, breaking out of the page column to the viewport's
 * centre, or with `wholeWindow` as large as the window. Held upright it is
 * tall instead: the window's width and the height of its small viewport,
 * `rows` stage pixels down (`data-layout="tall"`, the `tall:` variant),
 * with the text at 17 px or more. Everything inside positions in stage
 * pixels through `--px` and sizes text in em, its origin kept on a whole
 * device pixel (`useSnap`). It provides what it measures through
 * `usePixels`.
 */
export const Stage = ({
  children,
  className,
  style: styleProp,
  label,
  width: nativeWidth = NATIVE.width,
  height: nativeHeight = NATIVE.height,
  scale: fixed,
  crop: cropProp = 0,
  lift: liftProp = 0,
  bar = TALL_BAR,
  turned,
  small: smallScreen,
  tallWhenSmall = false,
  fill,
  wholeWindow = false,
  gutter = STAGE_GUTTER,
  wide,
}: StageProps) => {
  const measured = useScale(
    fixed,
    { width: nativeWidth, height: nativeHeight },
    tallWhenSmall,
    fill,
    wholeWindow,
    gutter,
    wide,
  );
  const { scale, tall, columns, rows, turn, small, scrolls } = measured;
  const whole = wholeWindow && !tall && !fixed;
  const crop = whole ? 0 : cropProp === 'fit' ? measured.crop : cropProp;
  const lift = tall ? liftProp : 0;
  const [root, setRoot] = useState<HTMLElement | null>(null);
  // Settled once the measured size has been painted: from then on a
  // change of lift moves smoothly, the first size never does
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setSettled(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  // The origin on a whole device pixel, wherever the page puts it
  useSnap(root, scale, fill !== undefined);
  // Focusing the game (a tap on it, or focus arriving from the page)
  // centres the stage in the viewport
  const centre = () =>
    root?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  // Scrolling while a press is down moves what was pressed away from the
  // pointer, and the press ends on something else: no click. So focus
  // that arrives with a press centres once the press and its click are over
  const press = useRef<{ centre: boolean } | null>(null);
  const onFocus = (event: FocusEvent<HTMLElement>) => {
    if (fixed) return;
    // Higher than the window (`tallWhenSmall`) its centre may not show what
    // has the focus, so the page follows that instead. Not after a press:
    // what was pressed is in sight
    if (scrolls) {
      const { target } = event;
      if (target === root || press.current) return;
      const by = scrollToShow(
        target.getBoundingClientRect(),
        window.innerHeight,
      );
      if (by) (document.fullscreenElement ?? window).scrollBy({ top: by });
      return;
    }
    const from = event.relatedTarget as Node | null;
    if (from && root?.contains(from)) return;
    if (press.current) press.current.centre = true;
    else centre();
  };
  const onPointerDownCapture = ({
    pointerType: by,
  }: ReactPointerEvent<HTMLElement>) => {
    if (fixed) return;
    const current = { centre: false };
    press.current = current;
    const over = () => {
      if (press.current === current) press.current = null;
    };
    const end = () => {
      window.removeEventListener('pointerup', end, true);
      window.removeEventListener('pointercancel', end, true);
      // A finger's focus and click come only after its `pointerup`: where
      // the focus scrolls the page, the press lasts until the click, or
      // until none came (a long press)
      if (scrolls && by === 'touch') {
        window.addEventListener('click', over, { capture: true, once: true });
        setTimeout(over, 400);
      } else over();
      // A task later: the click comes after `pointerup` in the same one
      if (current.centre) setTimeout(centre);
    };
    window.addEventListener('pointerup', end, true);
    window.addEventListener('pointercancel', end, true);
  };
  const onPointerDown = () => {
    if (fixed) return;
    const active = document.activeElement;
    if (!active || !root?.contains(active))
      root?.focus({ preventScroll: true });
  };
  const ask = fixed
    ? null
    : turn && turned
      ? turned
      : small && smallScreen
        ? smallScreen
        : null;
  if (ask) {
    return (
      <section
        data-stage
        aria-label={label}
        className={stage.turned()}
        style={{ ...styleProp, ['--px' as string]: '2px' }}
      >
        {ask}
      </section>
    );
  }
  const widthPx = columns * scale;
  const style: CSSProperties = {
    ...styleProp,
    width: widthPx,
    height: (tall ? rows : rows - crop) * scale,
    marginInline: `calc(50% - ${widthPx / 2}px)`,
    fontSize: fontSizeFor(scale, tall),
    ['--px' as string]: `${scale}px`,
    ['--bui-bar' as string]: `${tall ? bar : 0}px`,
  };
  return (
    // `data-stage`: normal leading, like the kit's `Pixels` (the site trims
    // every text block to its cap height). The pointer handler only moves
    // focus; a game is keyboard and touch playable through its menus.
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <section
      ref={setRoot}
      data-stage
      data-layout={tall ? 'tall' : undefined}
      data-scrolls={scrolls || undefined}
      data-whole-window={whole || undefined}
      tabIndex={-1}
      aria-label={label}
      data-slot="stage"
      className={stage.root({ className })}
      style={style}
      onFocus={onFocus}
      onPointerDownCapture={onPointerDownCapture}
      onPointerDown={onPointerDown}
    >
      {/* The full stage, its top rows above the section when cropped;
          lifted, it starts lower and ends at the same bottom (the bar) */}
      <PixelsContext.Provider value={measured}>
        <StageContext value={root}>
          <Announcer>
            <div
              // The whole window's stage follows the window at once: moving
              // smoothly, its lower edge would trail behind a resize
              data-settled={(settled && !whole) || undefined}
              className={stage.layer()}
              style={{
                top: (lift - crop) * scale,
                height: (rows - lift) * scale,
              }}
            >
              {children}
            </div>
          </Announcer>
        </StageContext>
      </PixelsContext.Provider>
    </section>
  );
};

const Center = ({
  children,
  className,
}: PropsWithChildren<{ className?: string }>) => (
  <div className={stage.center({ className })}>{children}</div>
);

Stage.Center = Center;
