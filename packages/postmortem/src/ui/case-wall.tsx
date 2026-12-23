'use client';

import { usePixels } from '@sebald/blip-ui';

import { TITLE } from '../assets/manifest';
import { OPENING_ART } from '../assets/opening';
import { onArtGrid } from './art-pixel';
import { px, useDevicePixelRatio } from './sprite';
import { wideTitle } from './title-layout';

type Layer = keyof typeof TITLE;

interface CaseWallProps {
  /** Its lamp is about to flare: lays the light over it, unseen until `useEnterMenu` shows it */
  lamp: boolean;
}

/** On a layer of its own, drawn before it is seen */
const LIGHT = 'absolute inset-0 opacity-0 will-change-[opacity]';

/**
 * The title's background, as dark as it is drawn: a veil or a band behind
 * the text would only hide it. On a tall stage the photos lie on the
 * bottom edge, since phones differ in height
 */
export const CaseWall = ({ lamp }: CaseWallProps) => {
  const { tall, columns, rows, scale } = usePixels();
  const dpr = useDevicePixelRatio();
  const grow = tall
    ? columns / TITLE.tall.width
    : wideTitle({ columns, rows }).wall;
  const layer = (name: Layer, position: string, light: '' | '-lit' = '') => {
    const { image } = OPENING_ART[`title/${name}${light}`];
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
          {lamp && (
            <div data-title="light" className={LIGHT}>
              <div
                className="absolute inset-0"
                style={layer('tall', 'top', '-lit')}
              />
              {/* The photos over the lit cork, lit where the lamp reaches them */}
              <div
                className="absolute inset-0"
                style={layer('tall-photos', 'bottom')}
              />
              <div
                className="absolute inset-0"
                style={layer('tall-photos', 'bottom', '-lit')}
              />
            </div>
          )}
        </>
      ) : (
        <>
          <div className="absolute inset-0" style={layer('wide', 'center')} />
          {lamp && (
            <div
              data-title="light"
              className={LIGHT}
              style={layer('wide', 'center', '-lit')}
            />
          )}
        </>
      )}
    </div>
  );
};
