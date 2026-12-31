'use client';

import {
  Confirm,
  FLOOR,
  Heading,
  Ledger,
  LedgerRow,
  Legend,
  Line,
  Picker,
  PickerGroup,
  PickerItem,
  PickerSetting,
  SpeechBubble,
  TAIL_REACH,
  TIMER_SIZE,
  Text,
  Timer,
  Typewriter,
  Window,
  useReducedMotion,
  useAnnounce,
  useAnyKey,
  useFeedback,
  useFullscreen,
  useKeys,
  useSound,
} from '@sebald/blip-ui';
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import type { ArenaCast } from '../lib/arena/cast';
import { nightOf } from '../lib/arena/light';
import { DEMO_END_MS, DEMO_PICK_MS, demoAction } from '../lib/attract';
import { MUSIC, duelCue } from '../lib/audio/music';
import {
  GHOST,
  GHOST_THERE,
  buddyHelps,
  buddyLine,
  buddyRuledOut,
  buddyStep,
} from '../lib/buddy';
import { type Look, SCENE_OF, STANDS } from '../lib/characters';
import {
  type DuelAction,
  type DuelState,
  type Side,
  earnedFlawless,
  readingMs,
  reduce,
  showsHint,
  toLose,
  toWin,
} from '../lib/duel';
import { duelLeft, duelPaused } from '../lib/events';
import {
  BUDDY_MISS_BARK,
  HINT,
  JUST_LEARNED,
  MENU_PROMPTS,
  VERDICTS,
  inTurn,
  pairById,
} from '../lib/lines';
import { playerName } from '../lib/save';
import { FRAME_MS, PLAYER_SHEETS } from '../lib/sprites';
import {
  type Step,
  AMBIENT,
  LAYOUT,
  STAGE,
  barsLabel,
  finishing,
  holdFor,
  phraseText,
  posesFor,
  scriptFor,
  typedChars,
  typingDuration,
  viewFor,
} from '../lib/stage';
import { ArenaBand, useFight } from './arena';
import { ARENA_ROOMS } from './arena-sheets';
import { BURST_CELLS, Burst } from './burst';
import { Character } from './character';
import { Controls } from './controls';
import { DemoLabel } from './demo-label';
import type { FrameModel } from './draw';
import { Frame } from './frame';
import { FullscreenSetting } from './fullscreen-setting';
import { Ghost, useGhostPart } from './ghost';
import { Hud } from './hud';
import { Learned } from './learned';
import { Missed } from './missed';
import { type Call, RoundCall } from './round-call';
import { VOICES } from './sounds';
import { TALL_BAR, px } from './stage';
import { cn } from './styles.utils';
import { useTrack } from './tracking';
import { useMusic, useSfx } from './use-sound';
import { shapeOf, useStageScale } from './window-shape';

/** Where the demo's words start. Held upright the two stand closer: over their heads */
const DEMO_LABEL_Y = { wide: 44, tall: 23 } as const;

/**
 * The hit-stop of the deciding blow: the stage holds its frame this long
 * under a white flash before the end beat runs on (two of its 8 fps steps)
 */
const HOLD_MS = 250;

/**
 * How long the replies are up, and Enter has rested, before one can be
 * picked: a press meant to skip the line before must not answer for the
 * player (three of the stage's 8 fps steps)
 */
const REST_MS = 375;

/**
 * Held upright, the window's sides, two columns in from the panel's: the room's
 * reflection on the ground (`Reflection`) shows beside it over five
 * columns, enough to read as the floor fading out, not a ragged edge
 */
const WINDOW_X = LAYOUT.panel.x + 2;

/** The wide window's words keep the inset a dialog has, twice a window's own */
const SIDES = 'not-tall:*:data-[slot=window-body]:px-edge';

/**
 * The same over and under them, where the window is taller than they need.
 * As rows that give way before anything else does, not as padding: the window
 * that measures the need goes without, so it never grows over the room for them
 */
const ENDS = [
  'not-tall:*:data-[slot=window-body]:before:shrink-9999 not-tall:*:data-[slot=window-body]:after:shrink-9999',
  'not-tall:*:data-[slot=window-body]:before:basis-[calc(--theme(--spacing-edge)---theme(--spacing-window))]',
  'not-tall:*:data-[slot=window-body]:after:basis-[calc(--theme(--spacing-edge)---theme(--spacing-window))]',
];

/**
 * Held upright: the window's top, a little air under the room, and the
 * least it is tall in CSS pixels, enough for a phrase and most menus, so
 * it keeps its size from line to menu; a longer menu grows it to the bar
 */
const TALL_TOP = LAYOUT.band + 6;
const TALL_WINDOW = 380;

/** Held upright, what a menu higher than counts as growing the window, in stage pixels */
const LINES_HEIGHT = 82;

/**
 * Held upright, the rows the room and the window move down by: the two
 * centred in what the bar leaves, for a window `height` CSS pixels tall,
 * when there is more room than they need
 */
const tallLift = (rows: number, scale: number, height: number) =>
  Math.max(
    0,
    Math.floor((rows - (TALL_BAR + height) / scale - TALL_TOP - 3) / 2),
  );

/**
 * `REST_MS` at the duel's end, for longer: who hurries through its last
 * lines, even at two presses a second, must not start the next duel
 */
const END_REST_MS = 750;

/** The entrance waits this long for the arena to load, then the talk begins */
const LATE_MS = 2000;

interface EndingItem {
  id: string;
  label: string;
  onSelect: () => void;
}

/**
 * The way on after a win blinks while the cursor is on it, between two
 * brightnesses as a title's call does; the words never go
 */
const NextUp = ({ children }: PropsWithChildren) => (
  <span className="in-aria-[current=true]:animate-bui-blink motion-reduce:animate-none">
    {children}
  </span>
);

interface DuelScreenProps {
  initial: DuelState;
  look: Look;
  /** The duel has a winner: once, as the deciding blow is struck */
  onDecided?: (duel: DuelState) => void;
  /** What the card at its end offers, the way on first */
  endings?: (won: boolean) => readonly EndingItem[];
  /** The demo has shown its end for a while */
  onEnd?: () => void;
  onBack: () => void;
  play?: 'player' | 'demo';
  className?: string;
}

interface Cursor {
  key: string;
  index: number;
  elapsed: number;
  skipped: boolean;
}

const atStart = (key: string): Cursor => ({
  key,
  index: 0,
  elapsed: 0,
  skipped: false,
});

interface Wrapped {
  duel: DuelState;
  before: DuelState;
}

const wrapped = (state: Wrapped, action: DuelAction): Wrapped => ({
  duel: reduce(state.duel, action),
  before: action.type === 'tick' ? state.before : state.duel,
});

const scriptKey = (state: DuelState) =>
  [
    state.phase,
    state.exchanges,
    state.turn,
    state.exchange?.phrase ?? '',
    state.outcome?.picked ?? '',
    state.hand.join(','),
    state.closer ?? '',
  ].join('|');

const prompt = (state: DuelState) =>
  state.phase === 'attack'
    ? MENU_PROMPTS[state.closer ? 'micDrop' : 'attack']
    : MENU_PROMPTS.defend;

export const DuelScreen = ({
  initial,
  look,
  onDecided,
  endings,
  onEnd,
  onBack,
  play = 'player',
  className,
}: DuelScreenProps) => {
  const demo = play === 'demo';
  // The duel, and the state before the last exchange resolved: the bars
  // stay on the old numbers through the lines, until the blow lands
  const [{ duel: state, before: shownBefore }, act] = useReducer(
    wrapped,
    initial,
    duel => ({ duel, before: duel }),
  );
  const [storedCursor, setCursor] = useState<Cursor>(() =>
    atStart(scriptKey(initial)),
  );
  const [pause, setPause] = useState<'off' | 'menu' | 'leave'>('off');
  const paused = pause !== 'off';
  const track = useTrack();
  const [whisperedOn, setWhisperedOn] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const measure = useStageScale();
  const { crop, tall, scrolls, columns, rows, scale: shownScale } = measure;
  const shape = shapeOf(measure);
  const feet = shape?.feet ?? LAYOUT.feet;
  const {
    settings: sound,
    music,
    cut,
    layers,
    pause: setMusicPaused,
    toggle: toggleSound,
  } = useSound();
  const effect = useSfx();
  const feedback = useFeedback();

  const { character } = state.setup;
  const scene = SCENE_OF[character.role];
  const playerSheet = PLAYER_SHEETS[state.setup.role][look];
  // Fought in the arena; with the sheets as before when it can't be loaded.
  // Under reduced motion it holds their poses and nobody attacks
  const wanted = useMemo<ArenaCast>(
    () => ({ left: playerSheet, right: character.sheet, scene }),
    [playerSheet, character.sheet, scene],
  );
  const { opening } = state.setup;
  const entering = opening !== undefined && !opening.again;
  const duelProgress = useRef<{
    phase: DuelState['phase'];
    stepKind?: Step['kind'];
    before: boolean;
  }>({
    phase: state.phase,
    stepKind: undefined,
    before: false,
  });
  const duelFight = useFight(wanted, arena => {
    if (!entering || reduced) return;
    const { phase, stepKind, before: inBefore } = duelProgress.current;
    if (phase !== 'intro') return;
    if (stepKind === 'enter') {
      arena.expect();
      arena.gesture(0, 'enter');
    } else if (stepKind === 'line' && inBefore) {
      arena.expect();
    } else if (stepKind === undefined) {
      arena.expect();
    }
  });
  const elsewhere = state.phase === 'intro' ? opening?.want?.room : undefined;
  const beforeCast = useMemo<ArenaCast | undefined>(
    () =>
      elsewhere && {
        left: playerSheet,
        right: character.sheet,
        scene: elsewhere,
      },
    [playerSheet, character.sheet, elsewhere],
  );
  const beforeFight = useFight(beforeCast ?? null, arena => arena.alone());
  const { failed } = duelFight;
  const fought = !failed && !reduced;

  // Centre the stage in the viewport when the player starts a duel, so the
  // panel is never below the fold; never for the demo, which starts by
  // itself and would pull a reader below the game back up, and never on a
  // scrolling stage (`Stage`'s `InView` leaves those alone)
  const rootRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (demo || scrolls) return;
    const frame = requestAnimationFrame(() => {
      rootRef.current
        ?.closest('[data-stage]')
        ?.scrollIntoView({ block: 'center', behavior: 'auto' });
    });
    return () => cancelAnimationFrame(frame);
  }, [demo, scrolls]);

  const steps = useMemo(() => scriptFor(state, fought), [state, fought]);
  // A new script starts at step 0 in the same render, so a stale elapsed
  // time can never skip through it
  const key = scriptKey(state);
  const cursor = storedCursor.key === key ? storedCursor : atStart(key);

  const step: Step | undefined =
    steps[Math.min(cursor.index, steps.length - 1)];
  const stepKind = step?.kind;
  const stepBefore = step?.kind === 'line' && Boolean(step.before);
  useLayoutEffect(() => {
    duelProgress.current = {
      phase: state.phase,
      stepKind,
      before: stepBefore,
    };
  }, [state.phase, stepKind, stepBefore]);
  // The run's first scene is in another room, with the player alone in it
  const before =
    step?.kind === 'line' && step.before && !beforeFight.failed && !failed
      ? step.before
      : undefined;
  const cast = failed ? null : before && beforeCast ? beforeCast : wanted;
  const { fight } = before ? beforeFight : duelFight;
  const arena = fight?.arena ?? null;
  const typingDone =
    !step ||
    step.kind !== 'line' ||
    reduced ||
    cursor.skipped ||
    cursor.elapsed >= typingDuration(step.text);

  const advance = () => {
    if (cursor.index + 1 < steps.length)
      setCursor({ ...atStart(key), index: cursor.index + 1 });
    else if (state.phase === 'intro') act({ type: 'begin' });
    else if (state.phase === 'resolve') act({ type: 'continue' });
  };

  // The duel's own time, which stands still in a pause, and per-step elapsed
  // time tracked off-state so static holds and menus never re-render at 8 Hz
  const clock = useRef(0);
  const stepTime = useRef({ at: '', elapsed: 0 });

  const onStep = (ms: number) => {
    clock.current += ms;
    if (!step) return;
    const stepId = `${key}:${cursor.index}:${step.kind}`;
    const prev =
      stepTime.current.at === stepId
        ? stepTime.current.elapsed
        : cursor.elapsed;
    const elapsed = prev + ms;
    stepTime.current = { at: stepId, elapsed };
    switch (step.kind) {
      case 'line': {
        const typed = reduced ? 0 : typingDuration(step.text);
        if (!cursor.skipped && elapsed >= typed + holdFor(step.text, step.hold))
          advance();
        else if (
          (!typingDone && prev < typed) ||
          (!reduced && throwing && prev < 250)
        )
          setCursor({ ...cursor, elapsed });
        break;
      }
      case 'enter':
        // Slow to load, the duel goes on without waiting for the entrance
        if (arena ? elapsed >= FRAME_MS && !arena.busy : elapsed >= LATE_MS)
          advance();
        break;
      case 'strike':
        if ((arena?.settled ?? true) && (cursor.skipped || elapsed >= step.ms))
          advance();
        break;
      case 'reveal':
        if (demo && elapsed >= step.ms) advance();
        else if (prev < REST_MS || (!reduced && landed && !cast && prev < 900))
          setCursor({ ...cursor, elapsed });
        break;
      case 'beat':
        if (elapsed >= step.ms) advance();
        else if (!reduced && landed && !cast && prev < 900)
          setCursor({ ...cursor, elapsed });
        break;
      case 'menu': {
        if (demo && elapsed >= DEMO_PICK_MS && prev < DEMO_PICK_MS) {
          const move = demoAction(state, Math.random);
          if (move) act(move);
        }
        // Ticks run the silence bar and the answer time the score's
        // speed points come from; once untimed reading time is spent, speed
        // points are already zero so further ticks are no-ops
        if (
          state.phase === 'defend' &&
          (state.silence !== null || state.answerMs < readingMs(state.menu))
        )
          act({ type: 'tick', ms });
        // The buddy's whisper has started on this exchange (the frame
        // loop is the event, so the resolve can look it up)
        const helps = buddyHelps(state, whisperedOn);
        const limit = state.silence?.limit ?? null;
        const buddyNow = helps
          ? buddyStep(
              state.silence ? state.silence.elapsed + ms : elapsed,
              limit,
            )
          : 0;
        const buddyPrev = helps
          ? buddyStep(state.silence ? state.silence.elapsed : prev, limit)
          : 0;
        if (buddyNow > 0 && whisperedOn !== state.exchanges)
          setWhisperedOn(state.exchanges);
        if (prev < REST_MS || buddyNow !== buddyPrev)
          setCursor({ ...cursor, elapsed });
        break;
      }
      case 'wait':
        if (demo && elapsed >= DEMO_END_MS) onEnd?.();
        else if (prev < END_REST_MS) setCursor({ ...cursor, elapsed });
    }
  };

  // Attract mode: any key or tap leaves the demo, for the title's menu;
  // a tap on its click, so the rest of it does not land on that menu
  useAnyKey(onBack, demo);

  const confirm = () => {
    if (!step) return;
    if (step.kind === 'line' && step.before) {
      // One press leaves the whole scene, for the duel
      const nextIndex = steps.findIndex(s => s.kind !== 'line' || !s.before);
      if (nextIndex >= 0) setCursor({ ...atStart(key), index: nextIndex });
      else advance();
    } else if (step.kind === 'line' && !typingDone) {
      setCursor({ ...cursor, skipped: true });
    } else if (step.kind === 'strike') {
      arena?.rush();
      setCursor({ ...cursor, skipped: true });
    } else if (
      step.kind === 'line' ||
      step.kind === 'enter' ||
      step.kind === 'reveal' ||
      step.kind === 'beat'
    ) {
      advance();
    }
  };

  const pauseDuel = () => {
    track(duelPaused(state));
    setPause('menu');
  };

  // The step waits for a choice, which its own menu takes
  const offering = step?.kind === 'menu' || step?.kind === 'wait';

  useKeys(
    {
      Escape: () => {
        effect(paused ? 'cancel' : 'confirm');
        if (paused) setPause('off');
        else pauseDuel();
      },
      ...(paused || offering ? {} : { Enter: confirm, ' ': confirm }),
    },
    !demo && pause !== 'leave',
    true,
  );

  // Escape out of fullscreen is the browser's: the game never gets that
  // press, and the timer would run on behind the change of size
  const full = useFullscreen();
  const wasFull = useRef(full);
  const onFullscreenLeft = useEffectEvent(() => {
    if (!demo && !paused && state.winner === null) pauseDuel();
  });
  useEffect(() => {
    if (wasFull.current && !full) onFullscreenLeft();
    wasFull.current = full;
  }, [full]);

  // Switching tabs during a duel pauses it so the silence bar never runs out
  const onHidden = useEffectEvent(() => {
    if (document.hidden && !demo && !paused && state.winner === null)
      pauseDuel();
  });
  useEffect(() => {
    const listener = () => onHidden();
    document.addEventListener('visibilitychange', listener);
    return () => document.removeEventListener('visibilitychange', listener);
  }, []);

  // Ahead of the menu's own listener (a layout effect of the screen's mount,
  // long before a menu opens), so a press too early isn't heard at all, not
  // even as a sound. The arrows work at once
  // What waits for the player: a choice, and what they should have said
  const waiting = (offering || step?.kind === 'reveal') && !paused && !demo;
  const fresh =
    waiting && cursor.elapsed < (step?.kind === 'wait' ? END_REST_MS : REST_MS);
  const enteredAt = useRef(-REST_MS);
  const guardEnter = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const rested = clock.current - enteredAt.current >= REST_MS;
    enteredAt.current = clock.current;
    if (!waiting || (rested && !fresh && !event.repeat)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  });
  useLayoutEffect(() => {
    const listener = (event: KeyboardEvent) => guardEnter(event);
    window.addEventListener('keydown', listener, true);
    return () => window.removeEventListener('keydown', listener, true);
  }, []);

  // Told at the deciding blow, not when the card is closed: a duel left or
  // a page closed before that still counts, and it is told once
  const told = useRef(false);
  const tellDecided = useEffectEvent(() => {
    if (told.current || demo) return;
    told.current = true;
    onDecided?.(reduce(state, { type: 'continue' }));
  });
  const decided = state.winner !== null;
  useEffect(() => {
    if (decided) tellDecided();
  }, [decided]);

  // What the arena plays follows the script: who speaks, who attacks and
  // who is left standing. The bars move when the attack lands
  const at = `${key}:${cursor.index}`;
  const [landedAt, setLandedAt] = useState<string | null>(null);
  const struck = landedAt === at;
  const [landing, setLanding] = useState({ at: '', jolt: false });
  const floored = landing.at === at;
  const thrower = state.exchange?.micDrop === true ? state.exchange.by : null;
  const stage = useEffectEvent(() => {
    if (!arena || !fought || !step) return;
    if (step.kind === 'strike') {
      arena.listen({
        onHit: () => setLandedAt(at),
        onLand: jolt => setLanding({ at, jolt }),
      });
      arena.strike(
        step.by === 'player' ? 0 : 1,
        step.epic ? 'epic' : 'attack',
        step.short,
        state.winner !== null,
      );
    } else if (state.phase === 'end') {
      if (cursor.index > 0) return;
      arena.gesture(0, state.winner === 'player' ? 'win' : 'lose');
      arena.gesture(1, state.winner === 'player' ? 'lose' : 'win');
    } else if (step.kind === 'enter') {
      if (arena.fighters[0].doing !== 'enter') arena.gesture(0, 'enter');
    } else if (step.kind === 'line' && step.before) {
      arena.gesture(0, step.before);
    } else {
      if (arena.fighters[0].doing === 'outside') arena.arrive();
      if (step.kind === 'line') {
        // Skipped on the way in: they are caught all the same
        if (entering && state.phase === 'intro') arena.arrive();
        const closing =
          thrower === step.speaker &&
          steps[cursor.index + 1]?.kind !== 'strike';
        arena.gesture(
          step.speaker === 'player' ? 0 : 1,
          closing ? 'boast' : 'talk',
          step.text,
        );
      }
    }
  });
  useEffect(() => stage(), [at, arena, fought]);
  useEffect(() => {
    if (typingDone && state.phase !== 'end') arena?.hush();
  }, [arena, typingDone, state.phase, at]);

  const defending = state.phase === 'defend' && step?.kind === 'menu';
  const whisper =
    defending && buddyHelps(state, whisperedOn)
      ? buddyStep(
          state.silence?.elapsed ?? cursor.elapsed,
          state.silence?.limit ?? null,
        )
      : 0;
  const missedAfterWhisper =
    state.phase === 'resolve' &&
    whisperedOn === state.exchanges - 1 &&
    // It would stand in front of the finishing move
    !finishing(steps, cursor.index) &&
    state.exchange?.by === 'opponent' &&
    state.outcome?.winner === 'opponent';
  const ghostLine: string | null = defending
    ? whisper > 0
      ? buddyLine(state.exchanges, state.setup.seed)
      : null
    : missedAfterWhisper
      ? BUDDY_MISS_BARK
      : null;
  const ghostWanted = ghostLine !== null;
  const ghostThere = useGhostPart(ghostWanted, { reduced, paused });

  const stands = STANDS[scene];
  const burstShown =
    thrower !== null &&
    !state.outcome?.offline &&
    (state.phase === 'defend' || state.phase === 'resolve');
  const throwing =
    burstShown &&
    !fought &&
    state.phase === 'defend' &&
    step?.kind === 'line' &&
    step.speaker === thrower;
  const landed =
    burstShown &&
    state.phase === 'resolve' &&
    state.outcome !== null &&
    state.outcome.winner === thrower;
  const popped = burstShown && state.phase === 'resolve' && !landed;
  const pulse =
    !reduced &&
    (throwing ||
      (landed &&
        (step?.kind === 'reveal' || step?.kind === 'beat') &&
        cursor.elapsed < 900));
  const shake =
    !reduced && throwing && cursor.elapsed < 250
      ? cursor.elapsed < 125
        ? 2
        : -2
      : 0;
  const flash = !reduced && throwing && cursor.elapsed < 125;
  const near = viewFor(stands);
  const steady = shape
    ? {
        x: near.x + Math.round((STAGE.width - columns) / 2),
        y: near.y + LAYOUT.feet - shape.feet,
      }
    : near;
  const view = { x: steady.x + shake, y: steady.y };
  const standX: Record<Side, number> = {
    player: stands.left - view.x,
    opponent: stands.right - view.x,
  };
  const poses = posesFor(state, step);
  const bubble = ghostLine && ghostThere === GHOST_THERE;
  const shown =
    state.phase === 'resolve' &&
    (step?.kind === 'line' || (step?.kind === 'strike' && !struck))
      ? shownBefore
      : state;
  const model: FrameModel = {
    scene: cast?.scene ?? scene,
    view,
    room: cast ? ARENA_ROOMS[cast.scene] : undefined,
  };
  const typedLength =
    step?.kind === 'line'
      ? typingDone
        ? step.text.length
        : typedChars(cursor.elapsed, step.text)
      : 0;

  const asking =
    state.phase === 'defend' &&
    state.exchange !== null &&
    (step?.kind === 'line' || step?.kind === 'menu');

  const menu = (() => {
    if (step?.kind !== 'menu' && !asking) return null;
    if (state.phase === 'attack') {
      const { closer } = state;
      return (
        <>
          {state.hand.map(id => (
            <PickerItem
              key={id}
              id={id}
              onSelect={() => act({ type: 'throw', phrase: id })}
            >
              {pairById(id).phrase}
            </PickerItem>
          ))}
          {closer && (
            <PickerItem
              id={closer}
              variant="accent"
              onSelect={() => act({ type: 'throw', phrase: closer })}
            >
              {pairById(closer).phrase}
            </PickerItem>
          )}
        </>
      );
    }
    if (state.phase === 'defend') {
      const answer = state.exchange?.answer;
      return state.menu.map(id => (
        <PickerItem
          key={id}
          id={id}
          ruledOut={id !== answer ? buddyRuledOut(whisper) : 0}
          onSelect={() => act({ type: 'counter', phrase: id })}
        >
          {pairById(id).counter}
        </PickerItem>
      ));
    }
    return null;
  })();

  const announce = (() => {
    if (!step) return '';
    if (step.kind === 'line') {
      const who = step.speaker === 'player' ? 'You' : character.name;
      return `${who}: ${step.text}`;
    }
    // Already said with the line it belongs to
    if (step.kind === 'strike' || step.kind === 'enter') return '';
    if (step.kind === 'reveal')
      return `Should have said: ${step.text}${step.learned ? ` ${JUST_LEARNED}` : ''}`;
    if (step.kind === 'menu') return showsHint(state) ? HINT : prompt(state);
    if (step.kind === 'wait') {
      const result =
        state.winner === 'player'
          ? 'You won'
          : state.boss
            ? 'You lost. The Stakeholder took it offline'
            : 'You lost';
      return `${result}. ${barsLabel(state, 'player')}. Choose where to go next.`;
    }
    return barsLabel(state, 'player');
  })();
  // Said through the stage's live region; again on resume, since the
  // pause menu spoke over it
  const say = useAnnounce();
  useEffect(() => {
    if (announce && !paused) say(announce);
  }, [announce, paused, say]);

  const timing = defending ? state.silence : null;

  // The window's height: one for the lines and every menu that fits,
  // its top clear of the duellists' feet, so nothing jumps from line to
  // menu; a longer menu (hard mode, a mic drop) grows it smoothly, and
  // the counters show once it has grown
  const roomRef = useRef<HTMLDivElement>(null);
  const heightRef = useRef<HTMLSpanElement>(null);
  const [room, setRoom] = useState<{
    tall: boolean;
    scale: number;
    need: number;
    fixed: number;
  } | null>(null);
  const measureRoom = useEffectEvent(() => {
    const el = roomRef.current;
    if (!el) return;
    const need = el.offsetHeight;
    const fixed = heightRef.current?.offsetHeight ?? 0;
    setRoom(prev =>
      prev &&
      prev.tall === tall &&
      prev.scale === shownScale &&
      prev.need === need &&
      prev.fixed === fixed
        ? prev
        : { tall, scale: shownScale, need, fixed },
    );
  });
  // One observer for the window's life: `Stage` remounts it after a `small`
  // or `turned` ask, which may leave the scale and orientation as they were
  useEffect(() => {
    const el = roomRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => measureRoom());
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure.small, measure.turn]);
  // Measured again before the paint at a new scale, not by a new observer
  useLayoutEffect(() => {
    measureRoom();
  }, [tall, shownScale]);
  // The growing window and its height follow the last measure in this
  // orientation, so a resize does not blank and restart its counters;
  // only `tallest` waits for a measure at this very scale
  const sameOrientationRoom = room && room.tall === tall ? room : null;
  const currentRoom =
    sameOrientationRoom && sameOrientationRoom.scale === shownScale
      ? sameOrientationRoom
      : null;
  const growing =
    !reduced &&
    sameOrientationRoom !== null &&
    sameOrientationRoom.need > sameOrientationRoom.fixed + 1;
  // Held upright, the tallest the window has needed this duel: the room
  // and the window centre on that, so they settle once (on the first long
  // menu) instead of moving with every one (set while rendering, React's
  // way to follow a value). Reset when orientation or scale changes.
  const [tallest, setTallest] = useState({
    tall,
    scale: shownScale,
    value: TALL_WINDOW,
  });
  const tallestValue =
    tallest.tall === tall && tallest.scale === shownScale
      ? tallest.value
      : TALL_WINDOW;
  if (
    tallest.tall !== tall ||
    tallest.scale !== shownScale ||
    (tall && currentRoom && currentRoom.need > tallestValue)
  ) {
    setTallest({
      tall,
      scale: shownScale,
      value:
        tall && currentRoom
          ? Math.max(tallestValue, currentRoom.need)
          : TALL_WINDOW,
    });
  }

  const legend = demo ? (
    <Legend keys={[['Any key', 'menu']]} touch="Tap for the menu" />
  ) : offering ? (
    <Legend
      keys={[
        ['↑↓', 'choose'],
        ['Enter', 'confirm'],
      ]}
      touch="Tap a line"
    />
  ) : step?.kind === 'line' && step.before ? (
    <Legend keys={[['Enter', 'skip']]} touch="Tap to skip" />
  ) : step?.kind === 'line' ||
    step?.kind === 'enter' ||
    step?.kind === 'strike' ||
    step?.kind === 'reveal' ? (
    <Legend keys={[['Enter', 'continue']]} touch="Tap to continue" />
  ) : null;

  // Nobody fights yet: the bars come in with the first exchange. By its end
  // they are there, and the beam slides without the entrance's delays
  const entrance =
    entering && state.exchanges === 0
      ? state.phase === 'intro'
        ? 'before'
        : 'now'
      : undefined;

  const won = state.winner === 'player';
  const flawless = earnedFlawless(state);
  const call: Call = !won
    ? state.boss
      ? 'offline'
      : 'lose'
    : flawless
      ? 'flawless'
      : 'win';
  const verdict = inTurn(
    VERDICTS[call === 'offline' ? 'lose' : call],
    state.setup.encounter,
  );
  const ways = state.phase === 'end' ? (endings?.(won) ?? []) : [];
  const back = ways.filter(({ id }) => id === 'roster');
  const { exchangesWon, exchangesLost, micDrops } = state.stats;
  const learned = state.collected.slice(state.setup.collected.length);

  // The deciding blow, as the end beat starts. Without the arena it gets a
  // flash and a held frame
  const blow = state.phase === 'end' && step?.kind === 'beat' && !demo;
  const [released, setReleased] = useState(false);
  // The arena has just shown the blow: its call comes at once
  const holding = blow && !reduced && !released && !fought;
  useEffect(() => {
    if (!holding) return;
    const timer = setTimeout(() => setReleased(true), HOLD_MS);
    return () => clearTimeout(timer);
  }, [holding]);
  const called =
    state.phase === 'end' &&
    !demo &&
    (step?.kind !== 'beat' || released || reduced || fought);

  // Also while they wait for everybody's yes, before the first duel
  const night = called ? nightOf(scene) : before === 'waits' ? 2 : 0;

  const band = cast ? (
    <ArenaBand
      fight={fight}
      still={reduced ? poses : undefined}
      paused={paused}
      night={night}
    />
  ) : (
    <>
      {burstShown && (
        <Burst
          x={Math.round(
            (standX.player + standX.opponent + LAYOUT.cell.width) / 2 - 48,
          )}
          y={feet - LAYOUT.cell.height + 8}
          cell={popped ? BURST_CELLS.popped : BURST_CELLS.small}
          pulse={pulse}
        />
      )}
      {flash && <div aria-hidden className="absolute inset-0 bg-white/60" />}
      <Character
        sheet={playerSheet}
        pose={poses.player}
        typing={!typingDone}
        micDrop={thrower === 'player'}
        x={standX.player}
        feet={feet}
        still={reduced || paused}
        light={AMBIENT[scene]}
      />
      <Character
        sheet={character.sheet}
        pose={poses.opponent}
        typing={!typingDone}
        micDrop={thrower === 'opponent'}
        facing="left"
        x={standX.opponent}
        feet={feet}
        still={reduced || paused}
        light={AMBIENT[scene]}
      />
    </>
  );

  useMusic(
    demo || state.phase === 'end'
      ? undefined
      : duelCue({
          scene,
          boss: state.boss,
          exchangesWon: state.stats.exchangesWon,
        }),
  );
  useEffect(() => {
    if (!demo) layers(state.momentum.player);
  }, [demo, layers, state.momentum.player]);
  useEffect(() => {
    if (demo) return;
    setMusicPaused(paused);
    return () => setMusicPaused(false);
  }, [demo, paused, setMusicPaused]);
  useEffect(() => {
    if (!blow) return;
    cut();
    if (!fought) effect('hit');
  }, [blow, cut, effect, fought]);
  // The music switch as it is when the duel is called, not again on a flip
  const jingle = useEffectEvent((won: boolean) => {
    if (sound.music) music(MUSIC[won ? 'win' : 'lose']);
    else effect(won ? 'win' : 'lose');
  });
  useEffect(() => {
    if (called) jingle(won);
  }, [called, won]);
  const flinching =
    !demo &&
    state.phase === 'resolve' &&
    state.outcome !== null &&
    (fought ? struck : step?.kind === 'reveal' || step?.kind === 'beat');
  useEffect(() => {
    if (floored && !demo) effect('thud');
  }, [floored, demo, effect]);
  const fastCounter =
    state.outcome?.fast === true &&
    state.outcome.winner === 'player' &&
    state.exchange?.by === 'opponent' &&
    state.setup.slot.silence !== null;
  useEffect(() => {
    if (!flinching) return;
    effect('hit');
    if (fastCounter) effect('fast');
  }, [flinching, fastCounter, state.exchanges, effect]);
  const micDropSaid =
    !demo && burstShown && step?.kind === 'line' && step.speaker === thrower;
  useEffect(() => {
    if (micDropSaid) effect('micDrop');
  }, [micDropSaid, state.exchanges, effect]);
  const typed = (sizing: boolean) =>
    step?.kind === 'line' ? (
      <Typewriter
        typed={typedLength}
        sound={!demo && !sizing}
        voice={
          VOICES[step.speaker === 'player' ? state.setup.role : character.role]
        }
      >
        {step.text}
      </Typewriter>
    ) : null;
  const ghostSpeaks = !demo && Boolean(bubble);
  useEffect(() => {
    if (ghostSpeaks && ghostLine) feedback('type', ghostLine, VOICES.ghost);
  }, [ghostSpeaks, ghostLine, feedback]);

  const promptLine =
    state.phase === 'attack' ? prompt(state) : showsHint(state) ? HINT : null;
  const punch =
    step?.kind === 'strike'
      ? step
      : step?.kind === 'beat'
        ? step.line
        : undefined;
  const contents = (sizing: boolean) => (
    <>
      {step?.kind === 'line' && !asking && (
        <Line
          variant={step.speaker === 'player' ? 'primary' : 'secondary'}
          past={step.before === 'waits'}
        >
          {typed(sizing)}
        </Line>
      )}
      {/* The line stays up while its attack lands: it is the punch. The
          one that wins the duel stays under the call, too */}
      {punch && (
        <Line variant={punch.speaker === 'player' ? 'primary' : 'secondary'}>
          {punch.text}
        </Line>
      )}
      {step?.kind === 'reveal' && (
        <Missed
          phrase={step.phrase}
          counter={step.text}
          learned={step.learned}
        />
      )}
      {(step?.kind === 'menu' || asking) && (
        <>
          {/* The phrase being answered, at full strength: it is what the
              player reads to pick, and the question, so a defence needs
              no prompt. Typed out first, then kept. */}
          {asking && state.exchange && (
            <Line
              variant="secondary"
              style={{
                paddingRight: `calc(${px(TIMER_SIZE.width, FLOOR)} + ${px(4)})`,
              }}
            >
              {step?.kind === 'line'
                ? typed(sizing)
                : phraseText(state.exchange.phrase)}
            </Line>
          )}
          {/* Air between the phrase and the replies, the first to give way:
              as `ENDS`, not in the window that measures the need */}
          {asking && !sizing && (
            <span
              aria-hidden
              className="shrink-9999999 basis-[calc(var(--px)*3)] tall:hidden"
            />
          )}
          <div
            className={cn(
              'flex min-h-0 flex-col',
              !promptLine &&
                'mt-[calc(var(--px)*2)] tall:mt-[calc(var(--px)*12+8px)]',
              step?.kind !== 'menu'
                ? 'invisible'
                : growing &&
                    !sizing &&
                    'animate-bui-appear [animation-delay:200ms]',
            )}
          >
            {promptLine && (
              <Text className="my-[calc(var(--px)*4)] tall:mt-[calc(var(--px)*8+8px)] tall:mb-[calc(var(--px)*10)]">
                {promptLine}
              </Text>
            )}
            <Picker
              label={state.phase === 'attack' ? 'Your phrases' : 'Counters'}
              active={!sizing && step?.kind === 'menu' && !paused && !demo}
              // Tighter than the menus' rows, so five fit the window before
              // it grows; held upright a row is a thumb's height or more,
              // and a longer list scrolls, with the rail beside it
              className="gap-0 tall:gap-1 [&_button]:py-[0.16em] tall:[&_button]:py-[0.25em] tall:[&_button]:leading-[1.2]"
            >
              {menu}
            </Picker>
          </div>
        </>
      )}
      {step?.kind === 'wait' && (
        <>
          <Heading
            className={
              won
                ? 'tracking-[0.1em] text-(--pb-gold) uppercase'
                : 'tracking-[0.1em] text-(--pb-stamp) uppercase'
            }
          >
            {verdict}
          </Heading>
          {/* The choices under the numbers, beside the lines learned: under
              both, the card would cover the room. The left column fits the
              longest name to come next (18.75em), but gives way first, so
              the longest comeback stays on one line (35em) */}
          <div className="mt-[calc(var(--px)*3)] grid grid-cols-[clamp(15em,100%-35em-var(--px)*10,18.75em)_minmax(0,1fr)] grid-rows-[auto_1fr] gap-x-[calc(var(--px)*10)] gap-y-[calc(var(--px)*3)] tall:mt-[calc(var(--px)*6)] tall:grid-cols-1 tall:grid-rows-none tall:gap-y-[calc(var(--px)*8)]">
            <Ledger className="self-start">
              <LedgerRow label="Exchanges won">
                {`${exchangesWon}/${exchangesWon + exchangesLost}`}
              </LedgerRow>
              <LedgerRow label="Mic drops">{micDrops}</LedgerRow>
            </Ledger>
            <div className="row-span-2 flex min-w-0 tall:row-span-1">
              <Learned pairs={learned.map(pairById)} won={won} />
            </div>
            {!demo && ways.length > 0 && (
              <Picker
                label="After the duel"
                active={!sizing && !paused}
                // On a short phone the card is full: there the room above
                // the way back would push it out of sight
                className="gap-0 tall:[@media(max-height:700px)]:*:data-[slot=picker-group]:mt-0!"
              >
                {[ways.filter(way => !back.includes(way)), back].map(
                  (group, i) =>
                    group.length > 0 && (
                      <PickerGroup key={i}>
                        {group.map(({ id, label, onSelect }) => (
                          <PickerItem
                            key={id}
                            id={id}
                            variant={id === 'roster' ? 'back' : 'default'}
                            onSelect={onSelect}
                          >
                            {id === 'next' ? <NextUp>{label}</NextUp> : label}
                          </PickerItem>
                        ))}
                      </PickerGroup>
                    ),
                )}
              </Picker>
            )}
          </div>
        </>
      )}
    </>
  );

  return (
    <Frame
      model={model}
      band={band}
      night={night}
      onStep={onStep}
      paused={paused || holding}
      label={`Pushback, duel against ${character.name}`}
      lift={tall ? tallLift(rows, shownScale, tallestValue) : 0}
      // The stage jolts as the loser lands, and only a little as the call
      // does: YOU WIN's slam (160 ms), YOU LOSE's drop (380 ms)
      className={cn(
        floored &&
          landing.jolt &&
          'animate-floor-jolt motion-reduce:animate-none',
        called &&
          (won
            ? 'animate-bui-thud [animation-delay:160ms]'
            : 'animate-bui-thud [animation-delay:380ms]') +
            // Not before it: the stage would wait a row lower
            ' [animation-fill-mode:forwards] motion-reduce:animate-none',
        className,
      )}
    >
      {/* The bars, at the top of what is shown when the ceiling is cropped;
          through a resolve line they show the state before it */}
      <Hud
        scale={shown.scale}
        toWin={toWin(state)}
        toLose={toLose(state)}
        momentum={shown.momentum}
        momentumTotal={state.rules.momentum}
        names={{
          player: playerName(state.setup.role, look),
          opponent: character.name,
        }}
        heads={{ player: playerSheet, opponent: character.sheet }}
        arena={cast}
        crop={crop}
        entrance={entrance}
        still={reduced || paused}
        // The duel is decided: the bars make way for the call, a fade
        // that stays under reduced motion
        className={cn(
          'transition-opacity duration-200 ease-bui-out',
          called && 'opacity-0',
        )}
      />

      {demo && <DemoLabel y={DEMO_LABEL_Y[tall ? 'tall' : 'wide']} />}

      {blow && !reduced && !fought && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 animate-bui-flash bg-(--pb-spark)"
        />
      )}

      {/* The round called over the room, in the bars' rows (they step
          out for it), so both duellists' faces stay in view; centred by
          its wrapper, since the call moves its own `translate` */}
      {called && (
        <div
          className="pointer-events-none absolute -translate-x-1/2"
          style={{
            left: px((shape ? columns : STAGE.width) / 2),
            top: px(crop + LAYOUT.call.y),
          }}
        >
          <RoundCall call={call} />
        </div>
      )}

      <button
        ref={rootRef}
        type="button"
        aria-label="Continue"
        tabIndex={-1}
        className="absolute inset-0 cursor-default"
        onClick={() => !paused && !offering && !fresh && confirm()}
      />

      {/* The window and the ghost perched on its corner, which moves
          up with it when a long menu grows the window: its height, as
          an accordion's, the one size a transform can't stand in for.
          Only a choice is tapped in it, once it has been up for a moment;
          otherwise a tap goes through to the stage's Continue under it */}
      <div
        className={cn(
          'absolute flex flex-col transition-[height] duration-200 ease-bui-out motion-reduce:transition-none',
          (!offering || fresh) && 'pointer-events-none',
        )}
        style={
          shape
            ? {
                left: px(shape.reply.left),
                width: px(shape.reply.width),
                bottom: px(LAYOUT.panel.x),
                height: sameOrientationRoom
                  ? `max(${px(shape.reply.height)}, ${sameOrientationRoom.need}px)`
                  : px(shape.reply.height),
                // A long menu grows the window up over the room, never
                // over the bars: past that the list scrolls
                maxHeight: px(rows - LAYOUT.panel.x - crop - LAYOUT.hud),
              }
            : {
                left: px(WINDOW_X),
                right: px(WINDOW_X),
                top: px(TALL_TOP),
                height: sameOrientationRoom
                  ? `max(${tallestValue}px, ${sameOrientationRoom.need}px)`
                  : TALL_WINDOW,
                maxHeight: `calc(100% - ${px(TALL_TOP + 3)} - var(--bui-bar))`,
              }
        }
      >
        <Window className={cn('min-h-0 w-full flex-1', SIDES, ENDS)}>
          {timing && (
            <Timer
              duration={timing.limit}
              remaining={timing.limit - timing.elapsed}
              paused={paused}
              sound={!demo}
              aria-label={`Silence, ${Math.ceil(Math.max(0, timing.limit - timing.elapsed) / 1000)} seconds left`}
              className="absolute not-tall:right-edge tall:right-[calc(var(--px)*3+4px)]"
              style={{ top: px(2) }}
            />
          )}
          {contents(false)}
          {legend}
        </Window>
        {/* The same window unseen at its natural height: what the shown
            one grows to when this is more than its own */}
        <div
          ref={roomRef}
          aria-hidden
          className="invisible absolute inset-x-0 bottom-0 flex flex-col"
        >
          <span
            ref={heightRef}
            className="absolute"
            style={{ height: px(shape?.reply.height ?? LINES_HEIGHT) }}
          />
          <Window className={cn('w-full', SIDES)}>
            {contents(true)}
            {legend}
          </Window>
        </div>
        {ghostThere > 0 && (
          <span
            className="pointer-events-none absolute"
            style={{
              right: px(
                GHOST.corner.right -
                  (LAYOUT.cell.width - GHOST.figure.left - GHOST.figure.width),
              ),
              bottom: `calc(100% - ${px(GHOST.corner.overlap)})`,
            }}
          >
            <Ghost
              step={whisper}
              part={ghostThere}
              leaving={!ghostWanted}
              still={reduced || paused}
              facing="left"
            />
          </span>
        )}
        {bubble && (
          <SpeechBubble
            side="bottom"
            offset={
              GHOST.corner.right + GHOST.figure.width / 2 - GHOST.bubble.right
            }
            className="pointer-events-none absolute max-w-[55%] text-balance"
            style={{
              right: px(GHOST.bubble.right),
              bottom: `calc(100% - ${px(GHOST.corner.overlap)} + ${px(LAYOUT.cell.height - GHOST.figure.top + GHOST.bubble.gap + TAIL_REACH)})`,
            }}
          >
            {ghostLine}
          </SpeechBubble>
        )}
      </div>

      <Controls
        escape={
          demo || paused
            ? undefined
            : {
                kind: 'pause',
                onPress: () => {
                  effect('confirm');
                  pauseDuel();
                },
              }
        }
        centreAt={crop + LAYOUT.names.y - 1}
        speaker="none"
      />

      {pause === 'leave' && (
        <Confirm
          title="Leave the duel?"
          confirm="Leave"
          onCancel={() => setPause('menu')}
          onConfirm={() => {
            track(duelLeft(state));
            onBack();
          }}
        >
          Back to the roster. The duel counts as neither a win nor a loss.
        </Confirm>
      )}
      {pause === 'menu' && (
        <div className="absolute inset-x-0 top-0 bottom-(--bui-bar) flex items-center justify-center bg-(--pb-bg)/80">
          <Window className="w-[60%]">
            <Text className="mb-[calc(var(--px)*3)] text-center">Paused</Text>
            <Picker label="Pause">
              <PickerItem id="resume" onSelect={() => setPause('off')}>
                Resume
              </PickerItem>
              <PickerSetting
                id="sound"
                value={sound.music || sound.sound ? 'On' : 'Off'}
                values={['Off', 'On']}
                onSelect={toggleSound}
                onStep={toggleSound}
              >
                Sound
              </PickerSetting>
              {/* Held upright the bar below has the switch, and the row no room */}
              {!tall && <FullscreenSetting />}
              <PickerItem
                id="back"
                onSelect={() => (decided ? onBack() : setPause('leave'))}
              >
                Back to the roster
              </PickerItem>
            </Picker>
            <Legend keys={[['Esc', 'resume']]} touch="Tap Resume" />
          </Window>
        </div>
      )}
    </Frame>
  );
};
