'use client';

import {
  Picker,
  PickerItem,
  Text,
  useAnnounce,
  useAnyKey,
  useFeedback,
  useInputKind,
  usePixels,
} from '@sebald/blip-ui';
import { useEffect, useRef, useState } from 'react';

import { CaseWall } from './case-wall';
import { Controls } from './controls';
import { Logo } from './logo';
import { Options } from './options';
import { Rules } from './rules';
import { px } from './sprite';
import { Stage, useStageInView } from './stage';
import { TALL, wideTitle } from './title-layout';
import { useTrack } from './tracking';

const FICTION =
  'All characters are fictional. Any resemblance to actual persons or teams is coincidental.';

interface TitleScreenProps {
  /** The game just opened: the logo and the call to play, before the menu */
  splash: boolean;
  /** The splash is over, and not shown again when the player comes back */
  onPlay: () => void;
  /** Start for a first visit, Continue once there is progress */
  start: 'start' | 'continue';
  /** Nothing left to continue: every incident is resolved */
  done: boolean;
  onContinue: () => void;
  onIncidents: () => void;
  onErase: () => void;
  onDrafts?: () => void;
}

type View = 'menu' | 'how' | 'options';

/** The call to play. A button, so a screen reader's or a switch's press counts as any other: `useAnyKey` hears its click */
const Call = ({ top, onPlay }: { top: number; onPlay: () => void }) => {
  const call =
    useInputKind() === 'touch' ? 'Tap to play' : 'Press Enter to play';
  const announce = useAnnounce();
  useEffect(() => announce(call), [announce, call]);
  const play = useFeedback();
  useAnyKey(() => {
    play('confirm');
    onPlay();
  });
  return (
    <button
      type="button"
      className="absolute inset-x-0 mx-auto w-max cursor-pointer text-[1.35em] outline-none tall:text-[1.1em]"
      style={{ top: px(top) }}
    >
      <Text variant="call">{call}</Text>
    </button>
  );
};

/** Where the title's parts go on this stage */
const useLayout = (splash: boolean) => {
  const { tall, columns, rows } = usePixels();
  if (tall) return TALL;
  const { splash: large, menu, ...rest } = wideTitle({ columns, rows });
  return { ...rest, logo: splash ? large : menu };
};

export const TitleScreen = (props: TitleScreenProps) => (
  <Stage name="Title" wholeWindow>
    <TitleView {...props} />
  </Stage>
);

/** The title inside its stage, whose size its layout reads */
const TitleView = ({
  splash,
  onPlay,
  start,
  done,
  onContinue,
  onIncidents,
  onErase,
  onDrafts,
}: TitleScreenProps) => {
  const [view, setView] = useState<View>('menu');
  const track = useTrack();
  const show = (next: 'how' | 'options') => {
    track({ type: 'screen', name: next });
    setView(next);
  };
  const close = () => setView('menu');
  const { logo, call, lines } = useLayout(splash);
  const root = useRef<HTMLDivElement>(null);
  useStageInView(root);
  return (
    <div ref={root} className="absolute inset-0">
      <CaseWall />
      <Logo top={logo.top} width={logo.width}>
        Postmortem
      </Logo>
      {splash ? (
        <Call top={call} onPlay={onPlay} />
      ) : (
        <div
          // No window, but a line's note goes under or beside the nearest one,
          // and without one over the lines below
          data-slot="window"
          // The words in the middle, without the cursor's column on their left
          className="absolute right-cursor-clear left-0 mx-auto w-max text-[1.35em] tall:text-[1.1em]"
          style={{ top: px(lines) }}
        >
          <Picker label="Menu" active={view === 'menu'}>
            <PickerItem
              id="continue"
              variant="accent"
              disabled={done}
              note={done ? 'Every incident is resolved.' : undefined}
              onSelect={onContinue}
            >
              {start === 'start' ? 'Start' : 'Continue'}
            </PickerItem>
            <PickerItem id="incidents" onSelect={onIncidents}>
              Incidents
            </PickerItem>
            <PickerItem id="how" onSelect={() => show('how')}>
              How to play
            </PickerItem>
            <PickerItem id="options" onSelect={() => show('options')}>
              Options
            </PickerItem>
          </Picker>
        </div>
      )}
      <p className="absolute inset-x-0 bottom-[calc(var(--px)*6)] m-0 px-edge text-center text-[0.85em] text-balance text-(--bui-text-bright) tall:bottom-[calc(var(--bui-bar)+var(--px)*8)] tall:px-[calc(var(--px)*13)] tall:text-[0.7em]">
        {FICTION}
      </p>
      {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- no control: it keeps a press on Sound from starting the game too (`useAnyKey` hears the window's clicks) */}
      <div onClick={event => event.stopPropagation()}>
        <Controls bare />
      </div>
      {view === 'how' && <Rules onClose={close} />}
      {view === 'options' && (
        <Options
          onClose={close}
          save={{ progress: start === 'continue', onErase }}
          onDrafts={onDrafts}
        />
      )}
    </div>
  );
};
