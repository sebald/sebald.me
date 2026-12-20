'use client';

import {
  Stage as BlipStage,
  Button,
  type StageProps as BlipStageProps,
  Text,
  canFullscreen,
  fullscreenFits,
  toggleFullscreen,
} from '@sebald/blip-ui';

import { paletteStyle } from './palette';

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

type StageProps = Pick<BlipStageProps, 'children' | 'className'> & {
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
    small={
      <Ask
        ask="Make the window bigger to play."
        or="Or have the screen to itself."
      />
    }
    {...props}
  />
);
