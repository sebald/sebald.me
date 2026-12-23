'use client';

import { usePixels } from '@sebald/blip-ui';
import { useRef } from 'react';

import { LOGO, MIN_DENSITY } from '../assets/manifest';
import { OPENING_ART } from '../assets/opening';
import { logoPixel } from './art-pixel';
import {
  artPx,
  artUnit,
  px,
  spriteBackground,
  useDevicePixelRatio,
  useOnDevicePixels,
} from './sprite';

/** Free on either side of it, in stage pixels */
const MARGIN = 8;

interface LogoProps {
  /** The game's name, for assistive technology: the letters are a picture */
  children: string;
  /** From the stage's top, in stage pixels */
  top: number;
  /** The width it comes close to, in stage pixels (`logoPixel`) */
  width: number;
}

/** The game's logo, centred across the stage. Snapped a little larger or smaller, it keeps its middle where `top` and `width` put it */
export const Logo = ({ children, top, width }: LogoProps) => {
  const { scale, columns } = usePixels();
  const dpr = useDevicePixelRatio();
  const picture = useRef<HTMLSpanElement>(null);
  useOnDevicePixels(picture);
  const unit = logoPixel({
    art: LOGO.width * MIN_DENSITY,
    target: width,
    room: columns - 2 * MARGIN,
    scale,
    dpr,
  });
  const middle = top + (width * LOGO.height) / LOGO.width / 2;
  return (
    <div
      data-title="logo"
      className="absolute inset-x-0 flex justify-center"
      style={{
        ...artUnit(`${unit * MIN_DENSITY}px`),
        top: `calc(${px(middle)} - ${artPx(LOGO.height / 2)})`,
      }}
    >
      <h2 className="sr-only">{children}</h2>
      <span
        ref={picture}
        aria-hidden
        className="block"
        style={{
          width: artPx(LOGO.width),
          height: artPx(LOGO.height),
          ...spriteBackground(OPENING_ART.logo, LOGO.width),
        }}
      />
    </div>
  );
};
