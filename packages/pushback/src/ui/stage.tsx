'use client';

import {
  Stage as BlipStage,
  Button,
  type StageProps as BlipStageProps,
  TALL_BAR,
  canFullscreen,
  fullscreenFits,
  px,
  toggleFullscreen,
  usePixels,
} from '@sebald/blip-ui';
import { useEffect, useRef } from 'react';

import { LEAST } from '../lib/shape';
import { paletteVars } from './palette';
import { useWindowStage } from './window-shape';

export { TALL_BAR };

export { px };

const offersFullscreen = () => canFullscreen() && fullscreenFits(LEAST);

const Ask = ({ ask, or }: { ask: string; or: string }) => (
  <>
    <p className="m-0 text-(--pb-gold)">{ask}</p>
    <p className="m-0 text-(--pb-muted)">
      {offersFullscreen() ? or : 'The meeting will wait.'}
    </p>
    {offersFullscreen() && (
      <Button className="mx-auto mt-4 w-fit" onClick={toggleFullscreen}>
        Play fullscreen
      </Button>
    )}
  </>
);

type StageProps = Pick<
  BlipStageProps,
  'children' | 'className' | 'label' | 'scale' | 'crop' | 'lift'
>;

/**
 * The stage in the middle of the window, at once: it starts under the page's
 * header, and glides there by itself only when it takes the focus, where a
 * second press meanwhile would hit another line. A phone keeps the page as
 * it is, and so does a stage that may be higher than the window (`scrolls`)
 */
const InView = () => {
  const ref = useRef<HTMLSpanElement>(null);
  const { tall, scrolls, scale, rows } = usePixels();
  useEffect(() => {
    if (!tall && !scrolls)
      ref.current?.closest('[data-stage]')?.scrollIntoView({ block: 'center' });
  }, [tall, scrolls, scale, rows]);
  return <span ref={ref} hidden />;
};

export const Stage = ({
  label = 'Pushback',
  children,
  ...props
}: StageProps) => {
  const stage = useWindowStage();
  return (
    <BlipStage
      label={label}
      style={paletteVars}
      turned={
        <Ask
          ask="Turn your phone upright."
          or="Or have the screen to itself, sideways."
        />
      }
      small={
        <Ask
          ask="Make the window bigger to play."
          or="Or have the screen to itself."
        />
      }
      {...stage}
      {...props}
    >
      {children}
      <InView />
    </BlipStage>
  );
};

Stage.Center = BlipStage.Center;
