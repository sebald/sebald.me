'use client';

import {
  BitmapText,
  Legend,
  Picker,
  PickerItem,
  Text,
  fontSizeFor,
  useAnnounce,
  useAnyKey,
  useFeedback,
  useInputKind,
  usePixels,
  useScale,
  Window,
} from '@sebald/blip-ui';
import { type CSSProperties, useEffect, useRef, useState } from 'react';

import { VERSION } from '../lib/version';
import { CaseWall } from './case-wall';
import { Controls } from './controls';
import { useEnterMenu } from './enter-menu';
import { Logo } from './logo';
import { Options } from './options';
import { Rules } from './rules';
import { px } from './sprite';
import { Stage } from './stage';
import { cn } from './styles.utils';
import { tallTitle, wideTitle } from './title-layout';
import { useTrack } from './tracking';
import { useScreens } from './use-screens';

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

const callFor = (kind: ReturnType<typeof useInputKind>) =>
  kind === 'touch' ? 'Tap to play' : 'Press Enter to play';

const CALL = 'absolute inset-x-0 mx-auto w-max';

/**
 * The words as Pushback's title draws them: bitmap letters in a full blink,
 * nothing between on and off. The letters are hidden from a screen reader
 */
const CallLetters = ({
  children,
  still = false,
}: {
  children: string;
  /** Without its own blink, which could be at its dark half through the answer's */
  still?: boolean;
}) => {
  const { tall } = usePixels();
  return (
    <Text
      variant="call"
      className={cn('block [--blink-low:0]', still && 'animate-none')}
    >
      <BitmapText size={tall ? 'default' : 'small'}>{children}</BitmapText>
    </Text>
  );
};

interface CallProps {
  /** Where it stands and the size of its pixels */
  style: CSSProperties;
  onPlay: () => void;
}

/** The call to play. A button, so a screen reader's or a switch's press counts as any other: `useAnyKey` hears its click */
const Call = ({ style, onPlay }: CallProps) => {
  const call = callFor(useInputKind());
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
      className={cn(CALL, 'cursor-pointer outline-none')}
      style={style}
    >
      <CallLetters>{call}</CallLetters>
      <span className="sr-only">{call}</span>
    </button>
  );
};

const useLayout = (splash: boolean) => {
  const { tall, columns, rows } = usePixels();
  if (tall) return tallTitle({ rows });
  const { splash: large, menu, ...rest } = wideTitle({ columns, rows });
  return { ...rest, logo: splash ? large : menu };
};

/** Copied from Pushback, which is not on this branch: the least its wide stage is laid out for (`LEAST` in its `lib/shape.ts`) */
const PUSHBACK_LEAST = { width: 400, height: 214 } as const;

/** The scale Pushback's stage may grow to, a 4K screen's (`fill` in its `ui/window-shape.ts`) */
const PUSHBACK_FILL = 10;

/**
 * The call and the menu in the size of Pushback's, so both games' titles read alike. Its
 * stage has more columns than this one and grows further, so the same window
 * gives it another stage pixel, and with it another text size, frame and
 * room. Held upright the two stages are the same
 */
const usePushbackSize = (): CSSProperties => {
  const { tall } = usePixels();
  const { scale } = useScale(
    undefined,
    undefined,
    false,
    PUSHBACK_FILL,
    true,
    0,
    PUSHBACK_LEAST,
  );
  if (tall) return {};
  return {
    fontSize: fontSizeFor(scale),
    ['--px' as string]: `${scale}px`,
    // Worked out on the stage, it does not follow `--px` down here by itself
    ['--bui-px' as string]: 'max(var(--px), var(--bui-min-px))',
  };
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
  const { tall, scale } = usePixels();
  const size = usePushbackSize();
  // Not by `px`: with that size it is Pushback's pixel, not the stage's
  const at = (top: number) => ({ ...size, top: top * scale });
  const kind = useInputKind();
  const touch = kind === 'touch';
  const stage = useRef<HTMLDivElement>(null);
  const { entering, play } = useEnterMenu(stage, onPlay);
  // The lamp's light is only for show: it waits for the code a fast player needs
  const ready = useScreens() !== null;
  return (
    <div ref={stage} className="absolute inset-0">
      <CaseWall lamp={ready && (splash || entering)} />
      <Logo top={logo.top} width={logo.width}>
        Postmortem
      </Logo>
      {splash ? (
        <Call style={at(call)} onPlay={play} />
      ) : (
        <Window className="absolute inset-x-0 mx-auto" style={at(lines)}>
          <Picker label="Menu" className="w-[14em]" active={view === 'menu'}>
            <PickerItem
              id="continue"
              variant="accent"
              disabled={done}
              // A window of its own beside this one: not before this one is open
              note={
                done && !entering ? 'Every incident is resolved.' : undefined
              }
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
          {!touch && (
            <Legend
              keys={[
                ['↑↓', 'choose'],
                ['Enter', 'confirm'],
              ]}
              touch=""
            />
          )}
        </Window>
      )}
      {entering && (
        <p
          data-title="call"
          aria-hidden
          className={cn(CALL, 'pointer-events-none my-0')}
          style={at(call)}
        >
          <CallLetters still>{callFor(kind)}</CallLetters>
        </p>
      )}
      <p className="absolute inset-x-0 bottom-[calc(var(--px)*6)] m-0 px-edge text-center text-[0.85em] text-balance text-(--bui-text-bright) tall:bottom-[calc(var(--bui-bar)+var(--px)*4)] tall:px-[calc(var(--px)*13)] tall:text-[0.7em] tall:leading-tight">
        {FICTION}{' '}
        <a
          href="/game-licence.txt"
          target="_blank"
          rel="noopener"
          className="whitespace-nowrap outline-none hover:underline focus-visible:bui-focus-line"
          aria-label="© 2026 Sebastian Sebald — Game licence (opens in a new tab)"
          onClick={event => event.stopPropagation()}
        >
          © 2026 Sebastian Sebald
        </a>
      </p>
      {view === 'menu' && (
        <p
          className="absolute m-0 text-[0.7em] leading-none text-(--bui-muted)"
          style={{ left: px(6), top: px(tall ? 10 : 6) }}
        >
          <span className="sr-only">Version </span>
          <span aria-hidden>v</span>
          {VERSION}
        </p>
      )}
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
