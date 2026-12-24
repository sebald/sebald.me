'use client';

import {
  Stage as BlipStage,
  Button,
  Screen,
  type StageProps as BlipStageProps,
  Text,
  canFullscreen,
  fullscreenFits,
  toggleFullscreen,
  usePixels,
} from '@sebald/blip-ui';
import {
  type CSSProperties,
  type PropsWithChildren,
  useEffect,
  useRef,
  useSyncExternalStore,
} from 'react';

import { FILL, fillFor } from './fill';
import { paletteStyle } from './palette';
import { TurnPhone } from './turn-phone';

/**
 * A tall stage with fewer rows (a 375 by 667 phone has 569) cannot show the
 * four lines of statements as well as the incident's title, nor the result's
 * menu as well as its hint: both are left out there
 */
export const SHORT_ROWS = 620;

/**
 * With fewer rows (a 375 by 667 phone in a browser) the result's card leaves out the
 * photo, which is shown on its own before it, and Incidents, which Back
 * opens too
 */
export const FULL_ROWS = 500;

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

const onResize = (notify: () => void) => {
  window.addEventListener('resize', notify);
  return () => window.removeEventListener('resize', notify);
};

const fillNow = () => fillFor(window.innerWidth, window.innerHeight);

const useFill = () => useSyncExternalStore(onResize, fillNow, () => FILL);

type StageProps = Pick<
  BlipStageProps,
  'children' | 'className' | 'wholeWindow'
> & {
  /** The screen's name, read as "Postmortem, <name>" */
  name: string;
};

export const Stage = ({ name, children, ...props }: StageProps) => {
  const fill = useFill();
  return (
    <BlipStage
      label={`Postmortem, ${name}`}
      style={paletteStyle}
      turned={
        <>
          <TurnPhone />
          <Ask
            ask="Turn your phone upright."
            or="Or have the screen to itself, sideways."
          />
        </>
      }
      // A page zoomed to 200% makes a laptop's window that small, and nobody
      // who needs the zoom can make it bigger
      tallWhenSmall
      // The game is the page: it grows with a big window, and has a phone's whole width
      fill={fill}
      {...props}
    >
      {children}
      <InView />
    </BlipStage>
  );
};

/** The rows of a wide stage at its smallest */
const NATIVE_ROWS = 214;

/**
 * Blip UI's `Screen` on a stage of the whole window: a third of the rows
 * it has to spare stay free over the title, so the window under it stands
 * near the middle. By the stage alone and not by what is in it: the title
 * keeps its place while a list under it gets shorter
 */
export const Page = ({
  className,
  children,
}: PropsWithChildren<{ className?: string }>) => {
  const { tall, rows } = usePixels();
  const spare = tall ? 0 : Math.max(0, Math.floor((rows - NATIVE_ROWS) / 3));
  return (
    <Screen
      className={className}
      style={
        spare > 0
          ? ({
              '--s-top': `calc(var(--px) * ${8 + spare})`,
            } as CSSProperties)
          : undefined
      }
    >
      {children}
    </Screen>
  );
};

/**
 * Its stage in the middle of the window, at once: it starts under the
 * page's header, and glides there by itself only when it takes the focus,
 * where a second press meanwhile would hit another line. Not where it may
 * be higher than the window (`scrolls`)
 */
const InView = () => {
  const ref = useRef<HTMLSpanElement>(null);
  const { scrolls, scale, rows } = usePixels();
  useEffect(() => {
    if (!scrolls)
      ref.current?.closest('[data-stage]')?.scrollIntoView({ block: 'center' });
  }, [scrolls, scale, rows]);
  return <span ref={ref} hidden />;
};
