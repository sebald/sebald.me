'use client';

import {
  Stage as BlipStage,
  Button,
  type StageProps as BlipStageProps,
  Text,
  canFullscreen,
  fullscreenFits,
  toggleFullscreen,
  usePixels,
} from '@sebald/blip-ui';
import { type RefObject, useEffect } from 'react';

import { paletteStyle } from './palette';

/**
 * A tall stage with fewer rows (a 375 by 667 phone has 569) cannot show the
 * four lines of statements as well as the incident's title, nor the result's
 * menu as well as its hint: both are left out there
 */
export const SHORT_ROWS = 620;

const offersFullscreen = () => canFullscreen() && fullscreenFits();

const Ask = ({ ask, or }: { ask: string; or: string }) => (
  <>
    <Text>{ask}</Text>
    <Text variant="hint">
      {offersFullscreen() ? or : 'The incident will wait.'}
    </Text>
    {offersFullscreen() && (
      <Button onClick={toggleFullscreen}>Play fullscreen</Button>
    )}
  </>
);

type StageProps = Pick<
  BlipStageProps,
  'children' | 'className' | 'wholeWindow'
> & {
  /** The screen's name, read as "Postmortem, <name>" */
  name: string;
};

export const Stage = ({ name, ...props }: StageProps) => (
  <BlipStage
    label={`Postmortem, ${name}`}
    style={paletteStyle}
    turned={
      <Ask
        ask="Turn your phone upright."
        or="Or have the screen to itself, sideways."
      />
    }
    // A page zoomed to 200% makes a laptop's window that small, and nobody
    // who needs the zoom can make it bigger
    tallWhenSmall
    // The game is the page: 1280 px wide in a big window, a phone's whole width
    fill={4}
    {...props}
  />
);

/**
 * The stage around `ref` in the middle of the window, at once: it starts
 * under the page's header, and glides there by itself only when it takes
 * the focus. Not where it may be higher than the window (`scrolls`)
 */
export const useStageInView = (ref: RefObject<HTMLElement | null>) => {
  const { scrolls, scale, rows } = usePixels();
  useEffect(() => {
    if (!scrolls)
      ref.current?.closest('[data-stage]')?.scrollIntoView({ block: 'center' });
  }, [ref, scrolls, scale, rows]);
};
