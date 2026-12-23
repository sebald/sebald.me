'use client';

import { usePixels } from '@sebald/blip-ui';

import { TITLE } from '../assets/manifest';
import { OPENING_ART } from '../assets/opening';
import { onArtGrid } from './art-pixel';
import { px, useDevicePixelRatio } from './sprite';
import { wideTitle } from './title-layout';

type Layer = keyof typeof TITLE;

/**
 * The title's background, as dark as it is drawn: a veil or a band behind
 * the text would only hide it. On a tall stage the photos lie on the
 * bottom edge, since phones differ in height
 */
export const CaseWall = () => {
  const { tall, columns, rows, scale } = usePixels();
  const dpr = useDevicePixelRatio();
  const grow = tall
    ? columns / TITLE.tall.width
    : wideTitle({ columns, rows }).wall;
  const layer = (name: Layer, position: string) => {
    const { image } = OPENING_ART[`title/${name}`];
    const { width, height } = TITLE[name];
    const devices = (width * grow * scale * dpr) / image.width;
    return {
      backgroundImage: `url(${image.src})`,
      backgroundSize: `${px(width * grow)} ${px(height * grow)}`,
      backgroundPosition: position,
      backgroundRepeat: 'no-repeat',
      imageRendering: onArtGrid(devices, 1)
        ? ('pixelated' as const)
        : undefined,
    };
  };
  // Until a stage has measured the window it is wide, at scale 1, which no
  // wide one is. The browser loads a picture as soon as it is asked for: a
  // phone got the wide one too
  if (!tall && scale <= 1) return null;
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      {tall ? (
        <>
          <div className="absolute inset-0" style={layer('tall', 'top')} />
          <div
            className="absolute inset-0"
            style={layer('tall-photos', 'bottom')}
          />
        </>
      ) : (
        <div className="absolute inset-0" style={layer('wide', 'center')} />
      )}
    </div>
  );
};
