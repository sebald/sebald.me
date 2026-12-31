'use client';

import {
  Confirm,
  Heading,
  Legend,
  Picker,
  PickerItem,
  PickerItemValue,
  ScrollRail,
  Window,
  overflows,
  useAnnounce,
  useAnyKey,
  useIdle,
  usePixels,
  useScroll,
} from '@sebald/blip-ui';
import {
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import logo from '../assets/sheets/logo.png';
import { ATTRACT_AFTER_MS } from '../lib/attract';
import type { Look, Mode } from '../lib/characters';
import {
  PAIRS,
  type PairId,
  ROLES,
  ROLE_LABELS,
  type Role,
  poolPairs,
} from '../lib/lines';
import type { Shape } from '../lib/shape';
import { PLAYER_IDS, PLAYER_SHEETS } from '../lib/sprites';
import { tallShift } from '../lib/title-scene';
import { VERSION } from '../lib/version';
import { preloadPeople, preloadRoom } from './arena-sheets';
import { Call, useCallWords } from './call';
import { Controls } from './controls';
import { useEnterMenu } from './enter-menu';
import { Glossary } from './glossary';
import { Options, type SaveSummary } from './options';
import { Stage, TALL_BAR, px } from './stage';
import { cn } from './styles.utils';
import { TitleArt } from './title-art';
import { useTrack } from './tracking';
import { useSfx } from './use-sound';
import { shapeOf } from './window-shape';

interface TitleScreenProps {
  start?: 'splash' | 'menu';
  mode: Mode;
  onMode: (mode: Mode) => void;
  onStart: () => void;
  onContinue: () => void;
  running?: { role: Role; look: Look; beaten: number; slots: number };
  save: SaveSummary;
  glossary: readonly PairId[];
  onErase: () => void;
  onAttract?: () => void;
}

const HOW_TO = [
  'A colleague throws a phrase. Pick the reply that fits.',
  'Every exchange you win pushes the shared scale your way. Three steps past the middle and the duel is yours.',
  'Win on your own throw, or counter fast, and your momentum grows. Full, a gold line appears: the mic drop, worth two steps.',
  'Whatever they throw, you keep the comeback, even when you miss. It answers the next colleague, and the boss.',
  'Easy: a ghost helps when you are losing, and nothing rushes you. Normal: a stopwatch runs from the second colleague on. Hard: less time, longer menus, double score. M mutes the sound, anywhere.',
] as const;

/** The usual line, because the cast is nine office archetypes and nobody in particular */
const FICTION =
  'All characters are fictional. Any resemblance to actual persons or teams is coincidental.';

/** How far an arrow scrolls the points, of what is in sight */
const HOW_TO_STEP = 0.5;

/**
 * Where the arrows would scroll the points, they do: any other key closes
 * them. Whether this press was one
 */
const scrollsHowTo = (points: HTMLElement | null, press: Event): boolean => {
  if (!points || !(press instanceof KeyboardEvent)) return false;
  const way = { ArrowUp: -1, ArrowDown: 1 }[press.key];
  if (!way || points.scrollHeight <= points.clientHeight + 1) return false;
  points.scrollBy({ top: way * HOW_TO_STEP * points.clientHeight });
  return true;
};

const HowTo = ({ points }: { points: RefObject<HTMLDivElement | null> }) => {
  const scroll = useScroll(points, 'how');
  const more = overflows(scroll);
  return (
    <div className="absolute inset-x-0 top-0 bottom-(--bui-bar) flex items-center justify-center bg-(--pb-bg)/60 p-[calc(var(--px)*6)]">
      <Window className="max-h-full w-full max-w-[calc(var(--px)*320)]">
        <Heading>How it works</Heading>
        <div className="mt-[calc(var(--px)*3)] flex min-h-0">
          <div
            ref={points}
            className="min-h-0 flex-1 [scrollbar-width:none] overflow-y-auto [&::-webkit-scrollbar]:hidden"
          >
            <ol className="m-0 grid list-none gap-[calc(var(--px)*2.5)] p-0 leading-[1.4]">
              {HOW_TO.map((line, i) => (
                <li key={i} className="flex gap-[1ch]">
                  <span className="shrink-0 text-(--pb-gold)">{i + 1}.</span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>
          </div>
          {more && <ScrollRail scroll={scroll} />}
        </div>
        <Legend
          keys={
            more
              ? [
                  ['↑↓', 'scroll'],
                  ['Enter', 'back'],
                ]
              : [['Enter', 'back']]
          }
          touch="Tap to go back"
        />
      </Window>
    </div>
  );
};

const LOGO_NATIVE = { width: 226, height: 77 } as const;

/**
 * Held upright the logo is a quarter larger than its render, nine tenths
 * of the stage's width: a drawn mark, on which the eye does not catch
 * uneven pixels the way it would on a sprite
 */
const TALL = {
  logo: { top: 69, width: 282, height: 96 },
  call: { top: 322, height: 25 },
  menu: 213,
} as const;

/**
 * Where the parts stand on the wide picture, whose top may be out of the
 * window: the logo on the roof's sign, the call on the dark floors, the menu
 * under the boss's window, which stays in sight
 */
const onPicture = ({ picture, logo }: Shape) => ({
  logo: { top: logo, ...LOGO_NATIVE },
  call: { top: picture.top + 195, height: 28 },
  menu: picture.top + 158,
});

type TitleView = 'splash' | 'menu' | 'how' | 'options' | 'glossary' | 'confirm';

interface TitleContentProps extends Omit<TitleScreenProps, 'start'> {
  view: TitleView;
  setView: (next: TitleView) => void;
  returned?: string;
  close: () => void;
  show: (next: 'how' | 'options' | 'glossary') => void;
}

export const TitleScreen = ({
  start = 'splash',
  ...rest
}: TitleScreenProps) => {
  const [view, setView] = useState<TitleView>(start);
  const [returned, setReturned] = useState<string>();
  const close = useCallback(() => {
    setReturned(view);
    setView('menu');
  }, [view]);
  const track = useTrack();
  const show = (next: 'how' | 'options' | 'glossary') => {
    track({ type: 'screen', name: next });
    setView(next);
  };
  return (
    <Stage label="Pushback, title">
      <TitleContent
        {...rest}
        view={view}
        setView={setView}
        returned={returned}
        close={close}
        show={show}
      />
    </Stage>
  );
};

const TitleContent = ({
  view,
  setView,
  returned,
  close,
  show,
  mode,
  onMode,
  onStart,
  onContinue,
  running,
  save,
  onErase,
  onAttract,
  glossary,
}: TitleContentProps) => {
  const effect = useSfx();
  const open = view !== 'splash';
  const over = view === 'how' || view === 'options';
  const covered = over || view === 'glossary';
  // Any key or a tap goes back (on the tap's click, so the rest of it
  // does not land on the menu that comes back under the finger; not the
  // press that opened it)
  const pointsRef = useRef<HTMLDivElement>(null);
  useAnyKey(event => {
    if (scrollsHowTo(pointsRef.current, event)) return;
    effect('cancel');
    close();
  }, view === 'how');
  const words = useCallWords('to play');
  const call = words.join(' ');
  const say = useAnnounce();
  useEffect(() => {
    if (!open) say(call);
  }, [open, call, say]);
  const measure = usePixels();
  const { tall, rows } = measure;
  const shape = shapeOf(measure);
  const at = shape ? onPicture(shape) : TALL;
  const shift = tall ? tallShift(rows) : 0;
  const partsRef = useRef<HTMLDivElement>(null);
  const { entering, enter } = useEnterMenu(partsRef);

  // Preload only once the player opens the menu (never on an idle splash),
  // and only the active run's player sheet when continuing instead of all six
  const runningRole = running?.role;
  const runningLook = running?.look;
  useEffect(() => {
    if (!open) return;
    preloadRoom('office');
    if (runningRole && runningLook)
      preloadPeople([PLAYER_SHEETS[runningRole][runningLook]]);
    else preloadPeople(PLAYER_IDS);
  }, [open, runningRole, runningLook]);

  useIdle(ATTRACT_AFTER_MS, () => onAttract?.(), Boolean(onAttract));

  // The splash: any key or a tap opens the menu (Blip UI's any key: on
  // the tap's click, and not the key that brought the title up)
  useAnyKey(() => {
    effect('confirm');
    enter();
    setView('menu');
  }, !open);

  // The glossary is here and not in a run because it outlives the runs.
  const collected = poolPairs(glossary).length;

  return (
    <>
      <TitleArt
        key={tall ? shift : 'wide'}
        shape={tall ? 'tall' : 'wide'}
        shift={shift}
        struck={entering}
      />
      <div ref={partsRef} className="contents">
        {/* As wide as the logo: placed from the middle, a heading would
          only get half the stage, and the logo would be squeezed to it.
          How to play takes its place: hidden, not moved, so it is back
          at once where it was when the window closes */}
        <h2
          className={cn(
            'absolute left-1/2 m-0 w-max -translate-x-1/2',
            view === 'how' && 'invisible',
          )}
          style={{ top: px(at.logo.top + shift) }}
        >
          {/* Pressed on the way to the menu, so not the part that is centred
            by a transform of its own */}
          <span data-title="logo" className="block">
            {/* oxlint-disable-next-line nextjs/no-img-element -- pre-scaled pixel art served unoptimized; avoids next/image client runtime */}
            <img
              src={logo.src}
              alt="Pushback"
              width={LOGO_NATIVE.width}
              height={LOGO_NATIVE.height}
              fetchPriority="high"
              draggable={false}
              className="block [image-rendering:pixelated]"
              style={{ width: px(at.logo.width), height: px(at.logo.height) }}
            />
          </span>
        </h2>

        {view === 'how' ? (
          <HowTo points={pointsRef} />
        ) : view === 'options' ? (
          <Options
            mode={mode}
            onMode={onMode}
            save={save}
            onErase={onErase}
            onClose={close}
          />
        ) : open ? (
          <div
            data-title="menu"
            className="absolute left-1/2 w-max -translate-x-1/2"
            style={{ top: px(at.menu + shift) }}
          >
            <Window>
              <Picker
                label="Title menu"
                className="w-[14em]"
                initial={returned ?? (running ? 'continue' : 'start')}
                active={view === 'menu'}
              >
                <PickerItem
                  id="start"
                  onSelect={() => (running ? setView('confirm') : onStart())}
                >
                  Start
                </PickerItem>
                {running && (
                  <PickerItem id="continue" onSelect={onContinue}>
                    Continue
                    <PickerItemValue variant="progress">
                      {running.beaten}/{running.slots}
                    </PickerItemValue>
                  </PickerItem>
                )}
                <PickerItem
                  id="glossary"
                  disabled={collected === 0}
                  note={
                    collected === 0
                      ? 'Nothing collected yet. Every phrase thrown at you in a duel lands here, for every run after.'
                      : undefined
                  }
                  onSelect={() => show('glossary')}
                >
                  Glossary
                  <PickerItemValue variant="progress">
                    {collected}/{PAIRS.length}
                  </PickerItemValue>
                </PickerItem>
                <PickerItem id="how" onSelect={() => show('how')}>
                  How to play
                </PickerItem>
                <PickerItem id="options" onSelect={() => show('options')}>
                  Options
                </PickerItem>
              </Picker>
              <Legend
                keys={[
                  ['↑↓', 'choose'],
                  ['Enter', 'confirm'],
                ]}
                touch="Tap a line"
              />
            </Window>
          </div>
        ) : null}
        {(!open || entering) && (
          /* The arcade call to play, under the logo: a full blink, nothing
           between on and off */
          <p
            data-title="call"
            aria-hidden={open || undefined}
            className={cn(
              'absolute inset-x-0 m-0 flex items-center justify-center [--blink-low:0]',
              // Its own blink could be at its dark half through the answer's
              open && 'pointer-events-none **:animate-none',
            )}
            style={{ top: px(at.call.top + shift), height: px(at.call.height) }}
          >
            {/* As narrow as the dark windows it stands on */}
            <Call words={words} stacked />
          </p>
        )}
      </div>
      {!over && (
        <p
          className={cn(
            'absolute left-1/2 m-0 w-full max-w-[42em] -translate-x-1/2 px-[calc(var(--px)*6)] text-center text-[0.7em] text-balance text-(--pb-text)',
            // On a low phone the words stand on the street, not under it
            (shift < 0 || shape) && 'bg-(--pb-ink)/75 py-[calc(var(--px)*3)]',
            // One line across the window, the street stays free
            shape && 'max-w-none',
          )}
          style={{
            bottom: tall
              ? `calc(${TALL_BAR}px + var(--px) * ${shift < 0 ? 0 : 6})`
              : 0,
          }}
        >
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
      )}
      {!covered && (
        <p
          className="absolute m-0 text-[0.7em] leading-none text-(--pb-muted)"
          style={{ left: px(6), top: px(tall ? 10 : 6) }}
        >
          <span className="sr-only">Version </span>
          <span aria-hidden>v</span>
          {VERSION}
        </p>
      )}
      {(tall || !covered) && (
        <Controls
          speaker="always"
          escape={
            covered
              ? {
                  kind: 'back',
                  onPress: () => {
                    effect('cancel');
                    close();
                  },
                }
              : undefined
          }
        />
      )}
      {view === 'glossary' && (
        <Glossary
          glossary={glossary}
          role={running?.role ?? ROLES[0]!}
          onClose={close}
        />
      )}
      {view === 'confirm' && running && (
        <Confirm
          title={`Abandon your run as ${ROLE_LABELS[running.role]}?`}
          confirm="Start a new run"
          onCancel={() => setView('menu')}
          onConfirm={() => {
            setView('menu');
            onStart();
          }}
        >
          One run at a time: picking a role for a new one ends this one. Your
          glossary and the roles you shipped stay.
        </Confirm>
      )}
    </>
  );
};
