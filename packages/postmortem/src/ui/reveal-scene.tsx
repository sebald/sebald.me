'use client';

import {
  BitmapText,
  SpeechBubble,
  TAIL_REACH,
  Text,
  Typewriter,
  useInputKind,
  useKeydown,
  usePixels,
  useSound,
} from '@sebald/blip-ui';
import {
  type CSSProperties,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';

import { SCENE } from '../assets/manifest';
import { canTalk } from '../lib/cast';
import { lastLine } from '../lib/ending';
import type { Incident } from '../lib/incident';
import { artPixel, skipHintPixel } from './art-pixel';
import { SKIP_AFTER_MS } from './ending';
import { Tailless } from './ghost';
import { STEP_MS } from './ghost-moves';
import {
  type RevealPace,
  type RevealPart,
  PART_STEPS,
  coveringPixel,
  feetAt,
  inTwoLines,
  flashAt,
  partAfter,
  pressedAt,
  shadeAt,
} from './reveal-parts';
import { castOf, figureHeight, RevealRoom } from './reveal-room';
import { SOUNDS } from './sounds';
import {
  artPx,
  artUnit,
  px,
  useDevicePixelRatio,
  useOnDevicePixels,
} from './sprite';
import { FULL_ROWS } from './stage';
import { cn } from './styles.utils';
import { voiceOf } from './voices';

/** Two letters a step */
const LETTERS_A_SECOND = 16;

const MODIFIERS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'Tab']);

/** Between a head and the tail over it, in art pixels */
const OVER_HEAD = 2;

/** Where the tail of a wide stage's bubble is, over the speaker, in stage pixels */
const TAIL = 62;

/** What a tall stage shows of the floor under the bubble, where `SkipHint` is, and between it and the feet, in stage and art pixels */
const UNDER_BUBBLE = 36;
const UNDER_FEET = 8;

/** The bubble comes with its first letter, never empty */
const FIRST_LETTER = 'animate-first-letter';

/** Beside the bubble on a tall stage, in stage pixels */
const TALL_EDGE = 6;

/**
 * That a press goes on, out of the joke's way: under the bubble on a tall
 * stage, on a wide one in the corner where the floor is empty, since what it
 * was about stands on their other side. In the title's bitmap letters, whose
 * ink line reads on every floor, but smaller, as the user chose
 */
const SkipHint = () => {
  const { tall, scale } = usePixels();
  const dpr = useDevicePixelRatio();
  const letters = useRef<HTMLSpanElement>(null);
  useOnDevicePixels(letters);
  const words =
    useInputKind() === 'touch' ? 'Tap to skip' : 'Press any key to skip';
  const unit = `${skipHintPixel({ tall, scale, dpr })}px`;
  return (
    <span
      className="absolute bottom-[calc(var(--px)*8)] left-edge block tall:inset-x-0 tall:bottom-0 tall:flex tall:items-center tall:justify-center"
      style={tall ? { height: px(UNDER_BUBBLE) } : undefined}
    >
      <span
        ref={letters}
        className="block"
        style={{ '--px': unit } as CSSProperties}
      >
        <Text variant="call" className="block [--blink-low:0]">
          <BitmapText size={tall ? 'default' : 'small'}>{words}</BitmapText>
        </Text>
      </span>
      <span className="sr-only">{words}</span>
    </span>
  );
};

interface RevealSceneProps {
  incident: Incident;
  pace: RevealPace;
  /** The way here was skipped: the lights are on, and the excuse starts */
  lit: boolean;
  /** `flashed`: the flash played out, no press cut it short; `alone`: the card has no room for the photo */
  onDone: (flashed: boolean, alone: boolean) => void;
}

/**
 * The culprit caught in the room it was about, over the whole window: the
 * lights go on, their excuse as they say it, a silence, and one flash,
 * which leaves the card. A press finishes what is running
 */
export const RevealScene = ({
  incident,
  pace,
  lit,
  onDone,
}: RevealSceneProps) => {
  const { tall, columns, rows, scale, scrolls } = usePixels();
  const dpr = useDevicePixelRatio();
  const [part, setPart] = useState<RevealPart>(lit ? 'talk' : 'dark');
  const [mouthOpen, setMouthOpen] = useState(false);
  const since = useRef(0);
  const go = (next: RevealPart | null, flashed: boolean) =>
    next === null ? onDone(flashed, tall && rows < FULL_ROWS) : setPart(next);
  const press = () => {
    if (performance.now() - since.current <= SKIP_AFTER_MS) return;
    since.current = performance.now();
    go(pressedAt(part), false);
  };
  useEffect(() => {
    since.current = performance.now();
  }, []);
  useKeydown(event => {
    if (event.repeat || MODIFIERS.has(event.key)) return;
    event.preventDefault();
    press();
  }, true);
  const goInTime = useEffectEvent(() => go(partAfter(part), true));
  useEffect(() => {
    if (part === 'talk') {
      const timer = setInterval(() => setMouthOpen(open => !open), STEP_MS * 2);
      return () => clearInterval(timer);
    }
    const timer = setTimeout(
      () => goInTime(),
      PART_STEPS[pace][part] * STEP_MS,
    );
    return () => clearTimeout(timer);
  }, [part, pace]);

  const sound = useSound();
  const heard = useEffectEvent((what: 'lightsOn' | 'shutter') => {
    sound.effect(SOUNDS[what]);
  });
  const isLit = part !== 'dark';
  useEffect(() => {
    if (isLit) heard('lightsOn');
  }, [isLit]);
  useEffect(() => {
    if (part === 'flash') heard('shutter');
  }, [part]);

  // In a window lower than the stage, what is said and who says it, not the empty wall
  const seen = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (scrolls) seen.current?.scrollIntoView({ block: 'end' });
  }, [scrolls, tall]);

  const culprit = castOf(incident, incident.culprit);
  const talks = canTalk(culprit.character);
  const told = part === 'rest' || part === 'flash' || part === 'fading';
  // The font has one width for every letter, so the longer half says how
  // wide. Its curly quotes are half a letter wider, at most one a half
  const halves = inTwoLines(lastLine(incident));
  const line = tall ? lastLine(incident) : halves.join('\n');
  const width = tall
    ? undefined
    : `calc(${Math.max(...halves.map(({ length }) => length)) + 0.5}ch + 2 * var(--spacing-window))`;
  const words = (
    <Typewriter
      rate={LETTERS_A_SECOND}
      sound={talks}
      voice={voiceOf(culprit.character)}
      skipped={told}
      onDone={() => setPart(now => (now === 'talk' ? 'rest' : now))}
    >
      {line}
    </Typewriter>
  );
  const isSaid = part === 'talk' || told;
  // From the start, so the feet stand over the whole line from the start
  const saying = isSaid ? words : <span aria-hidden>{line}</span>;
  const bubble = talks ? (
    <SpeechBubble
      side={tall ? 'top' : 'bottom'}
      align="start"
      offset={tall ? Math.round(columns / 2) - TALL_EDGE : TAIL}
      style={{ width }}
    >
      {saying}
    </SpeechBubble>
  ) : (
    <Tailless style={{ width }}>{saying}</Tailless>
  );

  const art = tall
    ? artPixel({ space: 2, art: 1, scale, dpr, density: 1 })
    : coveringPixel({
        width: columns / SCENE.width,
        height: rows / SCENE.height,
        scale,
        dpr,
      });
  const room = (
    <RevealRoom
      incident={incident}
      pose={
        told ? 'win' : part === 'talk' && mouthOpen && talks ? 'talk' : 'idle'
      }
      shade={shadeAt(part)}
      black={part === 'dark'}
    />
  );
  return (
    <button
      type="button"
      aria-label="Go on to the result"
      onClick={press}
      data-reveal
      className="absolute inset-0 cursor-pointer text-left text-[1em] outline-none tall:overflow-hidden"
      style={artUnit(`${art}px`)}
    >
      {tall ? (
        <span
          className="absolute"
          style={{
            left: px(TALL_EDGE),
            right: px(TALL_EDGE),
            bottom: px(UNDER_BUBBLE),
          }}
        >
          <span
            className="absolute left-1/2"
            style={{ top: artPx(-UNDER_FEET) }}
          >
            {room}
          </span>
          <span
            ref={seen}
            aria-hidden
            className={cn(
              'relative block text-pretty',
              isSaid ? FIRST_LETTER : 'invisible',
            )}
          >
            {bubble}
          </span>
        </span>
      ) : (
        <span
          className="absolute left-1/2"
          style={{ top: artPx(feetAt(Math.floor((rows * scale) / art))) }}
        >
          {room}
          <span ref={seen} className="absolute" />
          <span
            aria-hidden
            className={cn(
              // Larger than a screen's text, and with no limit: the whole window is the picture
              'absolute block text-[1.5em] whitespace-pre [--bui-reading:1em]',
              isSaid ? FIRST_LETTER : 'invisible',
            )}
            style={{
              left: px(-TAIL),
              bottom: `calc(${artPx(figureHeight(culprit.character) + OVER_HEAD)} + ${px(TAIL_REACH)})`,
            }}
          >
            {bubble}
          </span>
        </span>
      )}
      {(part === 'talk' || part === 'rest') && <SkipHint />}
      {flashAt(part) > 0 && (
        <span
          aria-hidden
          className="absolute -inset-(--px) bg-[#fff6e0]"
          style={{ opacity: flashAt(part) }}
        />
      )}
    </button>
  );
};
