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
  useFullscreen,
} from '@sebald/blip-ui';

import { paletteVars } from './palette';

export { TALL_BAR };

export { px };

const offersFullscreen = () => canFullscreen() && fullscreenFits();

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

export const Stage = ({ label = 'Pushback', ...props }: StageProps) => {
  const full = useFullscreen();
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
      // In the page it stays a part of it, at 3x; with the screen to itself it
      // takes what fits: 10 is a 4K screen's
      fill={full ? 10 : undefined}
      {...props}
    />
  );
};

Stage.Center = BlipStage.Center;
