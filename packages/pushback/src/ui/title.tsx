'use client';

import {
  BitmapText,
  Confirm,
  Heading,
  Legend,
  Picker,
  PickerItem,
  PickerItemValue,
  ScrollRail,
  Text,
  Window,
  overflows,
  useAnnounce,
  useAnyKey,
  useIdle,
  useInputKind,
  usePixels,
  useScroll,
} from '@sebald/blip-ui';
import NextImage from 'next/image';
import {
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import logo from '../assets/sheets/logo.png';
import { ATTRACT_AFTER_MS } from '../lib/attract';
import type { Mode } from '../lib/characters';
import {
  PAIRS,
  type PairId,
  ROLES,
  ROLE_LABELS,
  type Role,
  poolPairs,
} from '../lib/lines';
import type { Shape } from '../lib/shape';
import { PLAYER_IDS } from '../lib/sprites';
import { tallShift } from '../lib/title-scene';
import { VERSION } from '../lib/version';
import { preloadPeople, preloadRoom } from './arena-sheets';
import { Controls } from './controls';
import { useEnterMenu } from './enter-menu';
import { Glossary } from './glossary';
import { Options, type SaveSummary } from './options';
import { Stage, TALL_BAR, px } from './stage';
import { cn } from './styles.utils';
import { TitleArt } from './title-art';
import { useTrack } from './tracking';
import { useSfx } from './use-sound';
import { shapeOf, useStageScale } from './window-shape';

interface TitleScreenProps {
  start?: 'splash' | 'menu';
  mode: Mode;
  onMode: (mode: Mode) => void;
  onStart: () => void;
  onContinue: () => void;
  running?: { role: Role; beaten: number; slots: number };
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
  'Easy: a ghost helps and nothing rushes you. Normal: a stopwatch runs from the second colleague on. Hard: less time, longer menus, double score. M mutes the sound, anywhere.',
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
const scrollsHowTo = (points: HTMLElement | null): boolean => {
  const press = window.event;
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

/**
 * The call to play: the kit's call drawn in the bitmap letters, the
 * words for a screen reader beside them. A letter pixel is one stage
 * pixel on the wide stage, in two lines, as narrow as the dark windows it
 * stands on; two pixels held upright, where the stage pixel is small and
 * one would not read.
 */
const Call = ({ words }: { words: readonly [string, string] }) => {
  const { tall } = usePixels();
  const lines = tall ? [words.join(' ')] : words;
  return (
    <Text variant="call">
      <span className="flex flex-col items-center gap-[calc(var(--px)*3)]">
        {lines.map(line => (
          <BitmapText key={line} size={tall ? 'default' : 'small'}>
            {line.toUpperCase()}
          </BitmapText>
        ))}
      </span>
      <span className="sr-only">{words.join(' ')}</span>
    </Text>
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

export const TitleScreen = ({
  start = 'splash',
  mode,
  onMode,
  onStart,
  onContinue,
  running,
  save,
  onErase,
  onAttract,
  glossary,
}: TitleScreenProps) => {
  const effect = useSfx();
  const [view, setView] = useState<TitleView>(start);
  const [returned, setReturned] = useState<string>();
  const close = useCallback(() => {
    setReturned(view);
    setView('menu');
  }, [view]);
  const open = view !== 'splash';
  const track = useTrack();
  const show = (next: 'how' | 'options' | 'glossary') => {
    track({ type: 'screen', name: next });
    setView(next);
  };
  const over = view === 'how' || view === 'options';
  const covered = over || view === 'glossary';
  // Any key or a tap goes back (on the tap's click, so the rest of it
  // does not land on the menu that comes back under the finger; not the
  // press that opened it)
  const pointsRef = useRef<HTMLDivElement>(null);
  useAnyKey(() => {
    if (scrollsHowTo(pointsRef.current)) return;
    effect('cancel');
    close();
  }, view === 'how');
  const kind = useInputKind();
  const words = (
    kind === 'touch' ? ['Tap', 'to play'] : ['Press Enter', 'to play']
  ) as [string, string];
  const call = words.join(' ');
  const say = useAnnounce();
  useEffect(() => {
    if (!open) say(call);
  }, [open, call, say]);
  const measure = useStageScale();
  const { tall, rows } = measure;
  const shape = shapeOf(measure);
  const at = shape ? onPicture(shape) : TALL;
  const shift = tall ? tallShift(rows) : 0;
  const partsRef = useRef<HTMLDivElement>(null);
  const { entering, enter } = useEnterMenu(partsRef);

  // While the title waits for a key: who can be picked and the room behind
  // them (about 400 KB), so Pick a role opens drawn
  useEffect(() => {
    preloadRoom('office');
    preloadPeople(PLAYER_IDS);
  }, []);

  useIdle(ATTRACT_AFTER_MS, () => onAttract?.(), Boolean(onAttract));

  // The splash: any key or a tap opens the menu (Blip UI's any key: on
  // the tap's click, and not the key that brought the title up)
  useAnyKey(() => {
    effect('confirm');
    enter();
    setView('menu');
  }, !open);

  // Start always works; with a run in play it asks first. Continue is
  // under it only with a run, and the cursor starts on it then.
  // The glossary is here and not in a run because it outlives the runs.
  const collected = poolPairs(glossary).length;

  return (
    <Stage label="Pushback, title">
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
            <NextImage
              src={logo}
              alt="Pushback"
              width={LOGO_NATIVE.width}
              height={LOGO_NATIVE.height}
              unoptimized
              priority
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
            <Call words={words} />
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
          {FICTION}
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
    </Stage>
  );
};
