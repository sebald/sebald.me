'use client';

import {
  ActionBar,
  ActionBarButton,
  ActionBarGroup,
  ActionBarMenu,
  Legend,
  Notification,
  NotificationProvider,
  type GridPosition,
  useAnnounce,
  useFeedback,
  useInputKind,
  useKeydown,
  useKeys,
  useSound,
  usePixels,
  useReducedMotion,
  MenuDivider,
  MenuItem,
  MenuSwitch,
} from '@sebald/blip-ui';
import type { Effect } from '@sebald/blip-ui/sound';
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { artFor } from '../assets/art';
import { loadImage } from '../assets/load';
import type { Beat, BeatMistake, BeatTarget } from '../incidents/day-one';
import { type GhostLine, inWords, sayTo } from '../incidents/ghost-lines';
import type { Position } from '../lib/board';
import { isPerson } from '../lib/cast';
import { changeText, tickedText } from '../lib/change-text';
import { typeCheat } from '../lib/cheats';
import {
  answerBy,
  checkBoard,
  deniedText,
  goalText,
  namedText,
  questionText,
  wrongText,
} from '../lib/ending';
import { hint as hintOn } from '../lib/engine';
import {
  type Moment,
  advance,
  beatAt,
  canPick,
  cellsOf,
  crossingFrom,
  isDone,
  goalCell,
  mistakeOn,
  pointedOutBy,
} from '../lib/guide';
import { emptiedIn, pictureText } from '../lib/hint-text';
import type { CastId, Incident } from '../lib/incident';
import { namedIn } from '../lib/named';
import {
  type Action,
  type BoardState,
  type History,
  act,
  record,
  redo,
  startHistory,
  undo,
} from '../lib/play';
import {
  cellLabel,
  EVERYONE_PLACED,
  clueCells,
  crossCell,
  hasMaybes,
  litText,
  nextUnplaced,
  type PressRefusal,
  pressCell,
  refusalText,
} from '../lib/press';
import {
  type Picture,
  type ShownHint,
  showHint,
  shownHintKey,
} from '../lib/shown-hint';
import { reopened, tickOff } from '../lib/tick-off';
import { useAim } from './aim';
import { answerOf } from './answers';
import { WIDE_GAP } from './art-pixel';
import { useBareCell } from './bare-cell';
import { cardName, lineStart, shortName, tagsOf } from './cast';
import { CastRow } from './cast-row';
import { useCheats, useHold } from './cheats';
import { useHiddenClock } from './clock';
import { useCursorAway } from './cursor-away';
import {
  duckOnDenial,
  duckOnDoubt,
  type EndingPhase,
  LIGHTS_OUT_MS,
  MUSIC_BACK_MS,
  SETTLE_MS,
  SKIP_AFTER_MS,
  STILL_MS,
  WAVE_MS,
} from './ending';
import { FloatingGhost, pointAt, RestingGhost } from './floating-ghost';
import { Choice, GhostSays } from './ghost';
import {
  besideClue,
  type LineMoment,
  type Listener,
  lineFor,
  toldClue,
} from './ghost-line';
import { FLIGHT_MS, type GhostMove, SAYS_MS, STEP_MS } from './ghost-moves';
import { spotBeside, spotOff } from './ghost-spot';
import { SEVERITY_LABELS } from './incidents';
import {
  ANSWER_AT,
  idleCandidates,
  isAnswered,
  WAVE_SOUNDS_AT,
} from './late-wave';
import { hasSign, type Shaker, previewOf, shakerOf } from './mark-layout';
import { type Asked, MoreWindow } from './more';
import { preloadReveal } from './reveal-art';
import type { RevealPace } from './reveal-parts';
import { GHOST_VOICE, OFFICE_LOOP, SOUNDS, effectOf, rollTick } from './sounds';
import { px, useBoardMost, useBoardPixel, useTopRow } from './sprite';
import { SHORT_ROWS, Stage } from './stage';
import { type Pointing, StatementLines, StatementsDialog } from './statements';
import { cn } from './styles.utils';
import { setShowNames, useShowNames, useTickOff } from './switches';
import { useTrack } from './tracking';
import { useAir } from './use-air';
import { useRefused } from './use-refused';
import { useSeat } from './use-seat';
import { WavingPlan } from './waving-plan';

interface OpenHint {
  hint: ShownHint;
  /** A step to make, not a mistake on the board */
  isStep: boolean;
  /** A “what if” on its second picture */
  further: boolean;
}

interface BoardScreenProps {
  incident: Incident;
  board: BoardState;
  /** Every change to the board, to keep in the save */
  onChange: (board: BoardState) => void;
  /** A hint opened, by its `shownHintKey`: again each time the same one is */
  onHint: (hint: string) => void;
  /** Whether that hint would add to the result */
  costs: (hint: string) => boolean;
  /** The ghost's lines the player has heard, on any board */
  said: readonly string[];
  hasMadeMaybe: boolean;
  onSaid: (line: string) => void;
  /** Everyone has a place and it does not fit: again each time the same arrangement is up */
  onMiss: () => void;
  /** Someone named who was not the culprit */
  onWrongGuess: () => void;
  /** The culprit is named, and the clock has reported its time: the run is over, though its ending still plays */
  onSolve: () => void;
  /** How much of the ending plays; the one it was opened with counts, since naming the culprit saves the win */
  pace: RevealPace;
  /** The ending on the board has played, or was skipped */
  onResolve: (skipped: boolean) => void;
  onPlayed: (ms: number) => void;
  onRestart: () => void;
  /** The solution was shown (`GameProps.cheats`) */
  onPeek?: () => void;
  onLeave: () => void;
  onSkip?: () => void;
  /** Day One only: how many of its beats are done */
  beats?: number;
  onBeats?: (done: number) => void;
}

type Overlay = 'more' | Asked | 'statements' | null;

/**
 * Who the player is looking at, and from where: a statement or a name in it
 * marks those people on the board and in the cast row; a face in the cast
 * row marks their figure; a figure on the board only lights up its names
 */
interface Looking {
  members: readonly CastId[];
  from: 'statement' | 'cast' | 'board';
  /** The statement looked at, whose place is lit too */
  clue?: number;
}

/** One line on a phone 360 wide: a longer name (“Permanent marker”) leaves no room for “Tap to” */
const LONG_NAME = 11;

const unsureLine = (name: string) =>
  `${name.length < LONG_NAME ? `Tap to place ${name}` : `Place ${name}`}. Not sure? Tap the ?`;

/** The cells a hint's step writes on */
const notesOf = (action: Action): readonly Position[] =>
  action.kind === 'exclude' || action.kind === 'narrow' ? action.cells : [];

/** Empty ground under a face's last line, in CSS pixels: a bubble may touch that much */
const FACE_EDGE = 1;

/** Keys that say nothing on their own, nor move past the ending */
const MODIFIERS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'Tab']);

/**
 * A saved board has no history, but Day One's ghost says that Undo takes a
 * mistake back: one the player left with can still be undone
 */
const historyOf = (
  incident: Incident,
  board: BoardState,
  mistake: BeatMistake | null,
): History => {
  const when = mistake?.when;
  if (when?.kind !== 'breaks' && when?.kind !== 'at')
    return startHistory(board);
  return {
    ...startHistory(board),
    // Their statements were still open then
    past: [
      reopened(incident, act(board, { kind: 'pickUp', member: when.member })),
    ],
  };
};

const pointsOf = (
  target: BeatTarget,
  incident: Incident,
  board: BoardState,
): string[] => {
  switch (target.kind) {
    case 'cast':
      return target.members.map(pointAt.cast);
    case 'statement':
      return [pointAt.clue(target.clue)];
    case 'button':
      return [pointAt.button(target.button)];
    default:
      return cellsOf(target, incident, board).map(pointAt.cell);
  }
};

/** The faces and the X the player has to pick for it */
const neededFor = (beat: Beat | null) => {
  const goal = beat?.move.kind === 'do' ? beat.move.goal : null;
  if (goal?.kind === 'place') return [pointAt.cast(goal.member)];
  return goal?.kind === 'cross' ? [pointAt.button('x')] : [];
};

type Ways = NonNullable<GhostLine['how']>;

/** The ghost's words open without it when it is this late */
const LATEST_MS = 1000;

/** How to do what the ghost says, by keys or by touch */
const How = ({ keys, touch }: Ways) => (
  <>
    <span className="touch:hidden"> {keys}</span>
    <span className="hidden touch:inline"> {touch}</span>
  </>
);

const YOUR_TURN = 'Your turn';

/**
 * Over the ghost's words when they wait for the player and not for a Next.
 * `inLine`, before the first of them: on a low phone a line more would lie
 * over the cell they are about
 */
const YourTurn = ({ inLine }: { inLine: boolean }) => (
  <>
    <span
      className={cn(
        'bg-(--bui-ink) px-[0.6ch] font-semibold text-(--bui-paper)',
        inLine ? 'mr-[0.4ch]' : 'mb-related block w-fit',
      )}
    >
      {YOUR_TURN}
    </span>{' '}
  </>
);

/** The most the wide column takes, in stage pixels: wider, its lines are hard to follow */
const COLUMN_MOST = 240;

/** Between the wide column's parts: `section` with room, down to `related` (`useAir`) */
const COLUMN_GAP =
  'gap-[calc(--theme(--spacing-related)_+_(--theme(--spacing-section)_-_--theme(--spacing-related))_*_var(--air,1))]';

/** The actions apart from the keys under them: `regular`, down to `related` */
const FOOT_GAP =
  'gap-[calc(--theme(--spacing-related)_+_(--theme(--spacing-regular)_-_--theme(--spacing-related))_*_var(--air,1))]';

/** The board inside its stage, where `useNotify` and `useAnnounce` reach */
const Play = ({
  incident,
  board: saved,
  onChange,
  onHint,
  costs,
  said: heardLines,
  hasMadeMaybe,
  onSaid,
  onMiss,
  onWrongGuess,
  onSolve,
  pace: paceNow,
  onResolve,
  onPlayed,
  onRestart,
  onPeek,
  onLeave,
  onSkip,
  beats,
  onBeats,
  restarted,
  onHush,
}: BoardScreenProps & {
  restarted: boolean;
  /** Whether the music has to be silent: someone is named */
  onHush: (hushed: boolean) => void;
}) => {
  const { tall, rows, scrolls } = usePixels();
  const short = tall && rows < SHORT_ROWS;
  const { refuse, showing: refusing, cell: refused } = useRefused();
  const announce = useAnnounce();
  const track = useTrack();
  const sound = useSound();
  const play = useFeedback();
  const touch = useInputKind() === 'touch';
  const tags = useMemo(() => tagsOf(incident.cast), [incident.cast]);

  const [history, setHistory] = useState<History>(() => {
    const at = beats === undefined ? null : beatAt(beats);
    return historyOf(incident, saved, at && mistakeOn(at, incident, saved));
  });
  const board = history.present;
  const [landed, setLanded] = useState<CastId | null>(null);
  const [shaking, setShaking] = useState<(Shaker & { press: number }) | null>(
    null,
  );
  const [done, setDone] = useState(beats);
  // Several moments can come from one press (a look, then a refusal)
  // before the next render
  const doneRef = useRef(beats);
  /** Whether Day One lets them be picked by now */
  const mayPick = (member: CastId) =>
    doneRef.current === undefined || canPick(beatAt(doneRef.current), member);
  const [selected, setSelected] = useState<CastId | null>(() =>
    nextUnplaced(incident, saved, null, member =>
      canPick(beats === undefined ? null : beatAt(beats), member),
    ),
  );
  /** The X is picked instead of a person, who stays `selected` for the statements */
  const [crossing, setCrossing] = useState(false);
  const [canMaybe] = useState(() => hasMaybes(incident, saved));
  /** The one selected was picked twice */
  const [twice, setTwice] = useState(false);
  const [active, setActive] = useState<GridPosition>([1, 1]);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [ghost, setGhost] = useState<OpenHint | null>(null);
  /** Faces picked with the mouse in this incident, or null once a number key was pressed */
  const faceClicks = useRef<number | null>(0);
  const lineOn = (
    moment: LineMoment,
    {
      picked = selected,
      clicks = 0,
      told = null,
    }: Partial<Pick<Listener, 'picked' | 'clicks' | 'told'>> = {},
  ) =>
    beats === undefined
      ? lineFor(moment, {
          incident,
          picked,
          said: heardLines,
          hasMadeMaybe,
          clicks,
          told,
        })
      : null;
  /** What the ghost says after Day One, until the player goes on or closes it */
  const [due, setLine] = useState<GhostLine | null>(() => lineOn('opened'));
  const ticksOff = useTickOff();
  const line = due && inWords(due, ticksOff);
  /** Who the line is about, if not whoever is picked */
  const [about, setAbout] = useState<CastId | null>(null);
  /** The statement it is about, where it speaks of ticks */
  const [aboutClue, setAboutClue] = useState<number | null>(null);
  const isMoveLine = line?.when.kind === 'undoneNext';
  const isBesideLine = line?.when.kind === 'pickedBeside';
  const isKeysLine = line?.when.kind === 'clickedFaces';
  /** A line about whoever is picked comes and goes with them, but never takes another's place */
  const meet = (member: CastId, clicks = 0) => {
    if (line !== null && !isBesideLine) return;
    const met = lineOn(clicks > 0 ? 'clicked' : 'picked', {
      picked: member,
      clicks,
    });
    setLine(met);
    if (met?.when.kind === 'clickedFaces') setAbout(member);
  };
  /** Where a hint's step just wrote its notes */
  const [fresh, setFresh] = useState<readonly Position[]>([]);
  /** The cursor went on by keys while the hint was open, so it shows again */
  const [walked, setWalked] = useState(false);
  // Both by the placements they are about: ticks and notes leave them as
  // they are, a figure moved makes new ones
  const [settledOn, setSettledOn] = useState<BoardState['placements']>();
  const [keptLookingAt, setKeptLookingAt] =
    useState<BoardState['placements']>();
  /** Who was named and not it, the last one last */
  const [denied, setDenied] = useState<readonly CastId[]>([]);
  /** Who the ghost is flying to: named, and not answered yet */
  const [flight, setFlight] = useState<CastId | null>(null);
  const [named, setNamed] = useState<CastId | null>(null);
  const [looking, setLooking] = useState<Looking | null>(null);
  const [onGrid, setOnGrid] = useState(false);
  const planRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  // Before the ghost looks for its place
  useAir(columnRef, !tall);
  const cursorCell = () =>
    planRef.current?.querySelector<HTMLElement>(
      '[role=gridcell][tabindex="0"]',
    );
  const toCursor = () => cursorCell()?.focus({ preventScroll: true });
  // The cell that had the focus went with the old board, or with the old
  // layout (a page zoomed, a phone turned). A frame later: the grid mounts
  // its cells one render after itself
  const laidOut = useRef(tall);
  useEffect(() => {
    const relaid = laidOut.current !== tall;
    laidOut.current = tall;
    if (!restarted && !(relaid && onGrid)) return;
    const frame = requestAnimationFrame(toCursor);
    return () => cancelAnimationFrame(frame);
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- `onGrid` as it was when the layout changed: React sends no blur for a cell that is gone
  }, [restarted, tall]);
  const allNames = useShowNames();

  /** The board as the beat found it: its own line comes before any mistake on that one */
  const [foundBy, setFoundBy] = useState<BoardState | null>(null);
  const hear = (moment?: Moment, on: BoardState = board) => {
    if (doneRef.current === undefined) return;
    const next = advance(on, doneRef.current, moment);
    if (next === doneRef.current) return;
    doneRef.current = next;
    setDone(next);
    setFoundBy(on);
    onBeats?.(next);
  };

  // Stopped once the culprit is named, so the time is in the save before
  // the run ends
  useHiddenClock(
    (overlay === null || overlay === 'statements') && named === null,
    onPlayed,
  );

  const { placements } = board;
  const check = useMemo(() => checkBoard(incident, board), [incident, board]);
  const fits = check === 'fits';
  const settled = settledOn === placements;
  const ending: EndingPhase | null =
    named !== null ? 'named' : fits && settled ? 'asking' : null;
  const beat = done === undefined ? null : beatAt(done);
  /**
   * Everyone just got a place: until the ghost speaks nothing but Undo
   * answers, right or wrong, or the difference would tell which it is
   */
  const landing = check !== 'open' && !settled;
  const mistake =
    beat && ending === null && board !== foundBy
      ? mistakeOn(beat, incident, board)
      : null;
  const doubted =
    check === 'wrong' &&
    settled &&
    mistake === null &&
    keptLookingAt !== placements &&
    ghost === null;

  // As it is made, not once the ghost says so: Undo is quicker
  const miss = useEffectEvent(onMiss);
  useEffect(() => {
    if (check === 'wrong') miss();
  }, [check, placements]);

  const settle = useEffectEvent(() => {
    setSettledOn(placements);
    if (!fits) {
      sound.effect(SOUNDS.doubt);
      // Day One's ghost says what it is
      if (!beat || !mistakeOn(beat, incident, board))
        announce(wrongText(incident));
      return;
    }
    sound.effect(SOUNDS.fits);
    announce(questionText(incident));
  });
  useEffect(() => {
    // Under a window nobody would hear it
    if (!landing || overlay !== null) return;
    const timer = setTimeout(() => settle(), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [landing, overlay, placements]);

  const reduced = useReducedMotion();
  const resolved = useRef(false);
  /** When the last press that named someone, or cut the flight to them short, was made */
  const namedAt = useRef(0);
  const [pace] = useState(paceNow);
  const finish = (skipped: boolean) => {
    if (resolved.current) return;
    resolved.current = true;
    onResolve(skipped);
  };
  const skip = () => {
    if (!isDoubleTap()) finish(true);
  };
  // An effect, since the clock reports the last of its time as it stops
  const solve = useEffectEvent(() => onSolve());
  useEffect(() => {
    if (named !== null) solve();
  }, [named]);
  /** The ending's sounds that a skip has to end with the board */
  const stops = useRef<(() => void)[]>([]);
  const playUntilLeft = (effect: Effect) => {
    stops.current.push(sound.effect(effect));
  };
  useEffect(
    () => () => {
      stops.current.forEach(stop => stop());
      stops.current = [];
    },
    [],
  );
  const finishInTime = useEffectEvent(finish);
  const darken = useEffectEvent(() => playUntilLeft(SOUNDS.lightsOut));
  useEffect(() => {
    if (named === null) return;
    const timers = reduced
      ? [setTimeout(() => finishInTime(false), STILL_MS)]
      : [
          setTimeout(() => darken(), WAVE_MS[pace]),
          setTimeout(
            () => finishInTime(false),
            WAVE_MS[pace] + LIGHTS_OUT_MS[pace],
          ),
        ];
    return () => timers.forEach(clearTimeout);
  }, [named, reduced, pace]);

  // The same for a right and a wrong name, so its silence says nothing
  const isNaming = flight !== null || named !== null;
  const hush = useEffectEvent(onHush);
  useEffect(() => hush(isNaming), [isNaming]);

  // While the player still wonders who it was, or the lights go on in an empty room
  useEffect(() => {
    if (fits && !reduced) preloadReveal(incident);
  }, [fits, reduced, incident]);

  const target = incident.cast.find(({ id }) => id === incident.target)!;
  const answer = answerOf(target.character);
  /** Everyone's lights are on again: the ghost says who it was */
  const [waved, setWaved] = useState(false);
  /** The colleague who sits the wave out with the culprit, someone else each time */
  const [idle, setIdle] = useState<CastId | null>(null);
  const onWave = (step: number) => {
    if (isAnswered(step)) setWaved(true);
    if (reduced) return;
    if (step === WAVE_SOUNDS_AT.wave) playUntilLeft(SOUNDS.wave);
    if (step === WAVE_SOUNDS_AT.hop) playUntilLeft(SOUNDS.lateHop);
    if (step === WAVE_SOUNDS_AT.answer && answer) playUntilLeft(answer.sound);
  };

  const isDoubleTap = () =>
    performance.now() - namedAt.current <= SKIP_AFTER_MS;

  /** The ghost is beside them: the answer */
  const land = () => {
    if (flight === null) return;
    setFlight(null);
    if (answerBy(incident, board, flight) === 'right') {
      namedAt.current = performance.now();
      setNamed(flight);
      const others = idleCandidates(incident, flight);
      setIdle(others[Math.floor(Math.random() * others.length)] ?? null);
      if (reduced) sound.effect(SOUNDS.solved);
      else playUntilLeft(SOUNDS.hit);
      announce(namedText(incident, flight));
      return;
    }
    setDenied([...denied, flight]);
    sound.effect(SOUNDS.rejected);
    announce(deniedText(incident, flight));
  };
  const landInTime = useEffectEvent(land);
  const roll = useEffectEvent((step: number) => {
    sound.effect(rollTick(step));
  });
  useEffect(() => {
    if (flight === null || overlay !== null) return;
    const steps = reduced ? 0 : FLIGHT_MS / STEP_MS;
    const timers = [
      ...Array.from({ length: steps }, (_, step) =>
        setTimeout(() => roll(step), step * STEP_MS),
      ),
      setTimeout(() => landInTime(), reduced ? 0 : FLIGHT_MS),
    ];
    return () => timers.forEach(clearTimeout);
  }, [flight, overlay, reduced]);

  /** Whether the press on this person was taken by the ending: once everyone has a place nobody moves until the ghost spoke, and none once everything fits */
  const point = (member: CastId | null): boolean => {
    if (named !== null) {
      skip();
      return true;
    }
    if (landing) return true;
    if (!fits) return false;
    if (flight !== null) {
      if (!isDoubleTap()) land();
      return true;
    }
    if (ending !== 'asking' || member === null || denied.includes(member))
      return true;
    const answer = answerBy(incident, board, member);
    if (answer === null) return true;
    namedAt.current = performance.now();
    setFlight(member);
    // As it is made: an Undo while the ghost is on its way comes too late
    if (answer === 'wrong') onWrongGuess();
    return true;
  };

  /** The last placement, while nothing else was done since */
  const lastPlaced = useRef<{
    member: CastId;
    /** Who the game picked by itself after it */
    next: CastId | null;
    /** Who was placed right before, when `member` was the game's pick */
    before: CastId | null;
  } | null>(null);

  const letGo = (on: BoardState) => {
    if (doneRef.current === undefined) return;
    const now = beatAt(doneRef.current);
    setSelected(member =>
      member !== null && isDone(now, incident, on, member) ? null : member,
    );
  };

  const commit = (next: History, action?: Action) => {
    if (action) sound.effect(effectOf(action));
    setLanded(action?.kind === 'place' ? action.member : null);
    setShaking(null);
    setHistory(next);
    setGhost(null);
    if (action?.kind === 'place') {
      const clue = toldClue(
        incident,
        action.member,
        board,
        next.present,
        ticksOff,
      );
      setLine(lineOn('placed', { told: clue }));
      setAbout(action.member);
      setAboutClue(clue);
    } else lastPlaced.current = null;
    if (action?.kind === 'tick' && isTickLine) setLine(null);
    setFresh([]);
    // Statements can be ticked while the ghost asks: only a move makes it
    // another question
    if (next.present.placements !== placements) {
      setDenied([]);
      setFlight(null);
    }
    onChange(next.present);
    hear(undefined, next.present);
    letGo(next.present);
  };

  /** Day One shows its statements one by one, and a hint reads them all */
  const statementCount = beat ? beat.statements : incident.clues.length;
  const canHint = statementCount === incident.clues.length;
  /** Every move of the player's and of a hint's goes through here, so that each ticks alike */
  const played = (action: Action) =>
    record(history, action, (before, after) =>
      tickOff(incident, before, after, { on: ticksOff, shown: statementCount }),
    );
  const canCross = done === undefined || done >= crossingFrom;

  const hint = () => {
    if (landing || fits || !canHint) return;
    setKeptLookingAt(placements);
    if (ghost) {
      if (ghost.hint.next && !ghost.further) goFurther();
      else closeHint();
      return;
    }
    const found = hintOn({ incident, board });
    const shows = showHint(incident, board, found);
    // Day One is where the player learns to place
    const view =
      beats !== undefined && shows.action?.kind === 'place'
        ? { ...shows, action: null }
        : shows;
    const key = shownHintKey(board, view);
    const first = costs(key) ? lineOn('countedHint') : null;
    setLine(first);
    if (first) return;
    onHint(key);
    const shown = { hint: view, isStep: found.kind === 'step', further: false };
    setGhost(shown);
    setWalked(false);
    setLooking(null);
    sound.effect(SOUNDS.hint);
    tellHint(shown, view);
  };
  const closeHint = () => {
    leaveGhost();
    setGhost(null);
  };
  const goFurther = () => {
    if (!ghost?.hint.next) return;
    const shown = { ...ghost, further: true };
    setGhost(shown);
    tellHint(shown, ghost.hint.next);
  };
  /** What the open hint can be answered with; its step comes with the last picture */
  const answersTo = ({ hint, isStep, further }: OpenHint) => {
    const goesOn = hint.next !== null && !further;
    return {
      goesOn,
      action: goesOn ? null : hint.action,
      // “Got it” leaves open whether the ghost has done the step
      close: isStep && !goesOn ? 'I’ll do it myself' : 'Got it',
    };
  };
  const tellHint = (shown: OpenHint, picture: Picture) => {
    const { goesOn, action, close } = answersTo(shown);
    announce(
      [
        pictureText(incident, shown.hint, picture),
        !touch && goesOn && 'H: What then?',
        !touch && action && `A: ${labelOf(action)}.`,
        !touch && `Escape: ${close}.`,
      ]
        .filter(Boolean)
        .join(' '),
    );
  };
  const takeHint = () => {
    const action = ghost && answersTo(ghost).action;
    if (!action) return;
    leaveGhost();
    reply.current = '';
    if (action.kind === 'place') return placeForThem(action);
    make(action);
    setFresh(notesOf(action));
    announce(`${labelOf(action)}: done`);
  };
  /** As the player's own press there would, but whoever they have picked stays picked */
  const placeForThem = ({ member, position }: Action & { kind: 'place' }) => {
    const result = pressCell({
      incident,
      board,
      selected: member,
      crossing: false,
      notes: false,
      position,
    });
    if (result.kind !== 'act') return setGhost(null);
    const next = played(result.action);
    commit(next, result.action);
    // Not one of the player's two in a row, which Undo's line is about
    lastPlaced.current = null;
    const picks =
      selected === null || next.present.placements.has(selected)
        ? result.select
        : selected;
    if (picks !== selected) {
      setSelected(picks);
      setTwice(false);
    }
    say(
      [
        `${cellLabel(incident, next.present, position)}.`,
        tickedText(board, next.present),
        picks && picks !== selected && `${lineStart(nameOf(picks))} is next.`,
      ]
        .filter(Boolean)
        .join(' '),
    );
  };
  const labelOf = (action: Action) =>
    action.kind === 'place'
      ? `Place ${cardName(memberOf(action.member), tall)}`
      : 'Add the X';

  const make = (action: Action) => {
    commit(played(action), action);
  };

  const memberOf = (id: CastId) =>
    incident.cast.find(member => member.id === id)!;
  const nameOf = (id: CastId) => memberOf(id).name;
  /** The number that picks them, while it is one digit */
  const keyOf = (id: CastId) =>
    incident.cast.findIndex(member => member.id === id) + 1;

  const waiting = selected !== null && !placements.has(selected);
  const maybe = canMaybe && twice && waiting && !crossing && ending === null;

  const occupant = (position: Position) =>
    [...placements].find(
      ([, at]) => at[0] === position[0] && at[1] === position[1],
    )?.[0] ?? null;

  const { bare, strip, cover } = useBareCell();
  const { aimed, over, aim, release, unaim, handlers } = useAim(position => {
    cover();
    setActive([...position]);
  });
  const away = useCursorAway({
    over,
    active: overlay === null && named === null,
    takesEnter: () => {
      const focused = document.activeElement;
      return (
        !focused ||
        focused === document.body ||
        focused.matches('[data-slot=stage], [role=gridcell]')
      );
    },
    onReveal: () => {
      cover();
      aim(active);
      toCursor();
    },
  });
  const preview =
    aimed && !away && ending === null && !landing && !ghost
      ? previewOf({
          incident,
          board,
          selected,
          crossing,
          notes: maybe,
          position: aimed,
        })
      : null;

  /** From the ref: the press itself may have brought the next beat */
  const idleNote = () => {
    const now = doneRef.current === undefined ? null : beatAt(doneRef.current);
    return now?.idle ?? null;
  };

  const onStage = (selector: string) =>
    stageRef.current?.querySelector(selector) ?? null;
  /** Where a refusal's label points: at the cell, or at what to pick first, where nothing is wrong with the cell */
  const pointsAt = (
    refusal: PressRefusal,
    position: Position,
    text: string,
  ): { at: Element | null; cell: Position | null } => {
    const point = (name: string) =>
      onStage(`[data-point="${CSS.escape(name)}"]`);
    const at = point(pointAt.cell(position));
    if (refusal.reason !== 'nobody')
      return { at, cell: hasSign(refusal) ? position : null };
    if (text === EVERYONE_PLACED) return { at: null, cell: null };
    const now = doneRef.current === undefined ? null : beatAt(doneRef.current);
    const goal = now?.move.kind === 'do' ? now.move.goal.kind : null;
    if (goal === 'look') return { at, cell: position };
    if (goal === 'cross') return { at: point(pointAt.button('x')), cell: null };
    const face = now?.targets.find(target => target.kind === 'cast');
    return {
      at: point(face ? pointAt.cast(face.members[0]!) : pointAt.faces),
      cell: null,
    };
  };

  /** What a press came to, read together with what the ghost says next: the kit reads only the last thing said */
  const reply = useRef('');
  const say = (text: string) => {
    reply.current = text;
    // What the ghost says to this press is told before; later lines stand alone
    setTimeout(() => (reply.current = ''));
    announce(text);
  };
  const press = (position: Position) => {
    reply.current = '';
    setLooking(null);
    // The grid reports a look only when the cursor moves, not on the cell it is on
    hear({ kind: 'look', position });
    if (point(occupant(position))) return;
    const result = pressCell({
      incident,
      board,
      selected,
      crossing,
      notes: maybe,
      position,
    });
    switch (result.kind) {
      case 'select':
        setSelected(result.member);
        meet(result.member);
        setTwice(false);
        lastPlaced.current = null;
        if (isMoveLine && result.member === about) setLine(null);
        announce(`${nameOf(result.member)} selected`);
        return;
      case 'refuse': {
        const shaker = shakerOf(result.refusal, position);
        // A figure that shakes is no longer landing: it would drop again after
        setLanded(null);
        setShaking(
          last => shaker && { ...shaker, press: (last?.press ?? 0) + 1 },
        );
        hear({ kind: 'refuse', refusal: result.refusal });
        // Day One: nobody to pick now, so the beat has its own word for it, or none
        const text =
          result.refusal.reason === 'nobody' &&
          nextUnplaced(incident, board, null, mayPick) === null
            ? beat
              ? idleNote()
              : EVERYONE_PLACED
            : refusalText(incident, result.refusal);
        if (!text) return;
        refuse({
          text,
          ...pointsAt(result.refusal, position, text),
          avoid: () => [
            shaker?.kind === 'figure'
              ? onStage(`[data-figure="${CSS.escape(shaker.member)}"]`)
              : null,
            onStage('[data-ghost]'),
          ],
        });
        return;
      }
      case 'act': {
        const next = played(result.action);
        commit(next, result.action);
        unaim(position);
        if (result.action.kind === 'cross') strip(position);
        else cover();
        const picks =
          result.select === null || mayPick(result.select)
            ? result.select
            : nextUnplaced(incident, next.present, selected, mayPick);
        setSelected(picks);
        letGo(next.present);
        if (result.action.kind !== 'place') {
          say(changeText(incident, board, next.present));
          return;
        }
        const { member } = result.action;
        const goesOn = picks === member ? null : picks;
        const met = lineOn('picked', { picked: goesOn });
        if (met) setLine(met);
        const last = lastPlaced.current;
        lastPlaced.current = {
          member,
          next: goesOn,
          before: last?.next === member ? last.member : null,
        };
        say(
          [
            `${cellLabel(incident, next.present, position)}.`,
            tickedText(board, next.present),
            goesOn && `${lineStart(nameOf(goesOn))} is next.`,
          ]
            .filter(Boolean)
            .join(' '),
        );
      }
    }
  };

  const cross = (position: Position) => {
    if (landing || fits || !canCross) return;
    const action = crossCell(incident, board, position);
    if (!action) return;
    make(action);
    unaim(position);
    strip(position);
    say(changeText(incident, board, played(action).present));
  };

  const select = (member: CastId, by?: 'mouse' | 'number') => {
    setLooking(null);
    lastPlaced.current = null;
    if (point(member) || !mayPick(member)) return;
    if (member === selected && !crossing) return switchMaybe(!maybe);
    setTwice(false);
    setCrossing(false);
    setSelected(member);
    if (by === 'number') faceClicks.current = null;
    // Nine numbers: whoever has none can't be the example
    const counts = by === 'mouse' && faceClicks.current !== null;
    if (counts) faceClicks.current! += 1;
    meet(member, counts && keyOf(member) <= 9 ? faceClicks.current! : 0);
    if (isMoveLine && member === about) setLine(null);
    if (isKeysLine && by === 'number') setLine(null);
  };

  const switchMaybe = (on: boolean) => {
    if (landing || fits || !canMaybe || !waiting) return;
    setCrossing(false);
    setTwice(on);
    if (line?.when.kind === 'openedSeverity') setLine(null);
    announce(`${on ? 'Maybe' : 'Place'} ${shortName(nameOf(selected))}`);
  };

  const pickCross = () => {
    if (landing || fits || !canCross) return;
    setTwice(false);
    setCrossing(true);
  };

  const tick = (clue: number) => {
    make({ kind: 'tick', clue });
    announce(
      `${board.ticked.has(clue) ? 'Unticked' : 'Ticked'}: ${incident.clues[clue]!.text}`,
    );
  };

  const back = () => {
    if (history.past.length === 0) return;
    const meant = lastPlaced.current?.before ?? null;
    const next = undo(history);
    sound.effect(SOUNDS.pickUp);
    commit(next);
    const met = meant && lineOn('undoneNext');
    if (met || isMoveLine) {
      setLine(met);
      setAbout(meant);
    }
    say(`Undone. ${changeText(incident, board, next.present)}`);
  };
  const forward = () => {
    if (history.future.length === 0) return;
    const next = redo(history);
    sound.effect(SOUNDS.place);
    commit(next);
    say(`Redone. ${changeText(incident, board, next.present)}`);
  };

  const more = useCallback(() => {
    track({ type: 'screen', name: 'pause' });
    setOverlay('more');
  }, [track]);
  const ask = (asked: Asked) => {
    if (asked === 'rules') track({ type: 'screen', name: 'how' });
    if (asked === 'options') track({ type: 'screen', name: 'options' });
    setOverlay(asked);
  };
  const says = mistake ?? beat;
  const talking = says !== null && ending === null && !ghost && !doubted;
  /** The beat, or the mistake on it, whose bubble was put away */
  const [quiet, setQuiet] = useState<typeof says>(null);
  const [quietBeat, setQuietBeat] = useState<typeof beat>(null);
  const open = talking && says !== (mistake ? quiet : quietBeat);
  // Made again, a mistake is told again
  if (mistake === null && quiet !== null) setQuiet(null);
  const explains = open && mistake === null && beat?.move.kind === 'next';
  /** A button of the ghost's that goes away takes the focus with it */
  const leaveGhost = () => {
    if (document.activeElement?.closest('[data-ghost]')) toCursor();
  };
  const hushGhost = () => {
    leaveGhost();
    if (mistake) setQuiet(mistake);
    else setQuietBeat(beat);
  };
  const callGhost = () => {
    leaveGhost();
    setQuiet(null);
    setQuietBeat(null);
  };
  const goOn = () => {
    hear({ kind: 'next' });
    letGo(board);
    // The button stays while the next bubble has it too
    if (beatAt(doneRef.current ?? 0)?.move.kind !== 'next') leaveGhost();
  };
  const isMaybeLine = line?.when.kind === 'openedSeverity';
  const isTickLine = line?.when.kind === 'placedSomeone';
  const lineShows =
    line !== null &&
    ending === null &&
    !landing &&
    !ghost &&
    !doubted &&
    // It is about the picked face
    (!isMaybeLine || (waiting && !crossing)) &&
    // The message may lie over the box it is about
    !(isTickLine && refusing);
  const beside = besideClue(incident, selected);
  const closeLine = () => {
    leaveGhost();
    setLine(null);
  };
  const escape = () => {
    if (ghost) closeHint();
    else if (doubted) setKeptLookingAt(placements);
    // Where it explains there is nothing to put away but its Next
    else if (open && !explains) hushGhost();
    else if (lineShows) closeLine();
    else more();
  };
  useKeys({ Escape: escape }, overlay === null && named === null, true);

  const cheats = useCheats();
  const [peeking, setPeeking] = useState(false);
  const typed = useRef('');
  const togglePeek = () => {
    if (!peeking) onPeek?.();
    announce(peeking ? 'Solution hidden' : 'Solution shown');
    setPeeking(!peeking);
  };
  useKeydown(
    event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const next = typeCheat(typed.current, event.key);
      typed.current = next.typed;
      if (next.done) togglePeek();
    },
    cheats && overlay === null,
  );
  useKeydown(event => {
    if (event.repeat || MODIFIERS.has(event.key)) return;
    event.preventDefault();
    skip();
  }, named !== null);

  const titleHold = useHold(cheats ? togglePeek : undefined);

  useKeydown(
    event => {
      if (event.altKey || event.isComposing) return;
      const command = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      if (command) {
        if (key !== 'z') return;
        event.preventDefault();
        if (event.shiftKey) forward();
        else back();
        return;
      }
      const digit = Number(event.key);
      if (Number.isInteger(digit) && digit >= 1 && digit <= 9) {
        const member = incident.cast[digit - 1];
        if (!member) return;
        event.preventDefault();
        select(member.id, 'number');
        return;
      }
      const keys: Record<string, () => void> = {
        x: () => cross(active),
        n: () => switchMaybe(!maybe),
        u: back,
        r: forward,
        s: () => statementCount > 0 && setOverlay('statements'),
        h: hint,
        a: takeHint,
        g: () => {
          if (explains) goOn();
          else if (open) hushGhost();
          else if (talking) callGhost();
        },
        l: () => setShowNames(!allNames),
      };
      const run = keys[key];
      if (!run || event.shiftKey) return;
      event.preventDefault();
      run();
    },
    overlay === null && named === null,
  );

  const onActive = onGrid && !away ? occupant(active) : null;
  const seen: Looking | null =
    looking ?? (onActive ? { members: [onActive], from: 'board' } : null);
  // A statement's own names light up in its line only, not in every other one
  const highlight = new Set<CastId>([
    ...(seen && seen.clue === undefined ? seen.members : []),
    ...(selected === null ? [] : [selected]),
  ]);
  const figuresPointed = seen && seen.from !== 'board' ? seen.members : [];
  const pointedOut = open ? pointedOutBy(says, board) : [];
  const facesPointed = [
    ...(seen?.from === 'statement' ? seen.members : []),
    ...pointedOut.flatMap(target =>
      target.kind === 'cast' ? target.members : [],
    ),
  ];
  const whereIs = (member: CastId) => {
    const at = board.placements.get(member);
    if (!at) return 'not placed';
    const { rowNames, columnNames } = incident.board;
    return `${rowNames[at[0] - 1]}, ${columnNames[at[1] - 1]}`;
  };
  const pointing: Pointing = {
    highlight,
    whereIs,
    onPoint: member => {
      setLooking({ members: [member], from: 'statement' });
      announce(`${lineStart(nameOf(member))}: ${whereIs(member)}`);
    },
  };
  const lookFrom = (from: Looking['from']) => (member: CastId | null) =>
    setLooking(member ? { members: [member], from } : null);

  const answers = ghost && answersTo(ghost);
  const picture = ghost && ((ghost.further && ghost.hint.next) || ghost.hint);
  const shown = useMemo(
    () =>
      ghost &&
      picture && {
        ...picture,
        amiss: ghost.hint.amiss,
        emptied: emptiedIn(picture),
      },
    [ghost, picture],
  );

  // The building is drawn again for each new one
  const lit = useMemo(() => {
    if (ghost) return [];
    return open
      ? pointedOutBy(says, board).flatMap(target =>
          cellsOf(target, incident, board),
        )
      : [];
  }, [ghost, open, says, incident, board]);

  // Under a hint only its own tape lies on the floor
  const light =
    ghost || looking?.clue === undefined
      ? []
      : clueCells(incident, incident.clues[looking.clue]!);

  const look = (position: GridPosition) => {
    setActive(position);
    hear({ kind: 'look', position });
  };

  const lastDenied = denied.at(-1);
  const answered =
    named !== null && waved
      ? namedText(incident, named)
      : lastDenied !== undefined && flight === null
        ? deniedText(incident, lastDenied)
        : null;
  const picked = ending === null ? selected : (named ?? flight);
  const { size } = incident.board;
  const boardArt = useBoardPixel(size);
  const seatRef = useRef<HTMLSpanElement>(null);
  const rest = useSeat(stageRef, seatRef, boardArt, doubted || ending !== null);
  const move = useMemo((): GhostMove | null => {
    if (!rest || (!doubted && ending === null)) return null;
    const people = [...placements.values()];
    const beside = (member: CastId) =>
      spotBeside(size, placements.get(member)!, people);
    if (doubted) return { kind: 'doubt', rest };
    if (named !== null) {
      const to = beside(named);
      const at = placements.get(target.id)!;
      const off = spotOff(
        size,
        to,
        { at, isObject: !isPerson(target.character) },
        placements.get(named)!,
      );
      return { kind: 'found', to, off, size };
    }
    if (flight !== null) return { kind: 'point', rest, to: beside(flight) };
    if (lastDenied !== undefined)
      return { kind: 'deny', rest, to: beside(lastDenied) };
    return { kind: 'ask', rest };
  }, [
    size,
    rest,
    placements,
    doubted,
    ending,
    named,
    flight,
    lastDenied,
    target,
  ]);
  /** What the ghost says once it is beside its words; over the board only who it was */
  const [saying, saysAfter]: [string | null, number] = doubted
    ? ['doubt', SAYS_MS.doubt]
    : ending === null || flight !== null
      ? [null, 0]
      : named !== null
        ? [waved ? 'found' : null, 0]
        : lastDenied !== undefined
          ? [`deny ${lastDenied}`, SAYS_MS.deny]
          : ['ask', SAYS_MS.ask];
  const [spoken, setSpoken] = useState<string | null>(null);
  useEffect(() => {
    if (saying === null || reduced) return;
    // The ghost itself opens them (`onGhostThere`); a page in the background
    // draws nothing, so it never arrives there
    const timer = setTimeout(() => setSpoken(saying), saysAfter + LATEST_MS);
    return () => {
      clearTimeout(timer);
      setSpoken(null);
    };
  }, [saying, saysAfter, reduced]);
  const words = {
    art: boardArt,
    seat: seatRef,
    isOpen: saying !== null && (reduced || spoken === saying),
    isAway: named !== null,
  };
  const ducking = doubted
    ? duckOnDoubt(incident)
    : ending === 'asking' && flight === null && lastDenied !== undefined
      ? duckOnDenial(lastDenied)
      : null;
  const { culprit, revealScene, cast: people } = incident;
  useEffect(() => {
    // Ahead of time, or the ghost's first steps and the scene's play unseen
    const character = people.find(({ id }) => id === culprit)!.character;
    const art = [
      artFor('ghost/hover-1'),
      artFor(`scene/${revealScene}`),
      isPerson(character) ? artFor(`reveal/${character}`) : undefined,
    ];
    // One that fails is asked for again where it shows
    for (const picture of art)
      if (picture) loadImage(picture.image.src).catch(() => {});
  }, [people, culprit, revealScene]);
  const how = beat && !mistake ? beat.how : undefined;
  const goal = beat && goalCell(beat);
  /** No room for a larger bubble: a low phone, or a page zoomed until its stage scrolls */
  const low = short || scrolls;
  const floating = open && says && (
    <FloatingGhost
      size={incident.board.size}
      stage={stageRef}
      label="Ghost"
      fit={low ? 'low' : 'large'}
      says={says.say}
      targets={pointedOut
        .slice(0, 1)
        // On a phone there is no room to point at Hint: with the bubble over
        // it the ghost would hide a statement, side by side they hide nothing
        .filter(
          target =>
            !(tall && target.kind === 'button' && target.button === 'hint'),
        )
        .flatMap(target => pointsOf(target, incident, board))}
      needed={[
        ...pointedOut
          .slice(1)
          .flatMap(target => pointsOf(target, incident, board)),
        ...(goal ? [pointAt.cell(goal)] : []),
        ...neededFor(beat),
      ]}
      controls={
        <>
          {explains ? (
            <Choice key="next" label="Next" keys="G" onClick={goOn} />
          ) : (
            <Choice key="close" label="Close" keys="Esc" onClick={hushGhost} />
          )}
          {beat?.skip && !mistake && onSkip && (
            <Choice label="Skip Day One" onClick={onSkip} />
          )}
        </>
      }
    >
      {!explains && <YourTurn inLine={low} />}
      {says.say}
      {how && <How {...how} />}
    </FloatingGhost>
  );
  const lineName = isMoveLine || isKeysLine ? about : selected;
  const lineSays =
    line &&
    sayTo(line, lineName && { name: nameOf(lineName), key: keyOf(lineName) });
  const justPlaced = about === null ? undefined : placements.get(about);
  const lineTarget = (): string[] => {
    switch (line?.when.kind) {
      case 'openedSeverity':
        return selected === null ? [] : [pointAt.cast(selected)];
      case 'pickedBeside':
        // On a phone it would stand on the other statements or the faces: the lit one says enough
        return tall || beside === null ? [] : [pointAt.clue(beside)];
      case 'placedSomeone':
        // It may be open again by now, after an Undo
        if (aboutClue === null || (ticksOff && !board.ticked.has(aboutClue)))
          return [];
        // On a phone theirs may be out of sight by now: the boxes are in one column
        return tall ? [pointAt.boxes] : [pointAt.clue(aboutClue)];
      case 'clickedFaces':
        return about === null ? [] : [pointAt.cast(about)];
      case 'undoneNext':
        return justPlaced ? [pointAt.cell(justPlaced)] : [];
      default:
        return [];
    }
  };
  const lineBubble = lineShows && lineSays && (
    <FloatingGhost
      size={incident.board.size}
      stage={stageRef}
      label="Ghost"
      together
      says={lineSays}
      targets={lineTarget()}
      needed={isTickLine && justPlaced ? [pointAt.cell(justPlaced)] : []}
      controls={
        <>
          {line.when.kind === 'countedHint' && (
            <Choice main label="Show me" keys="H" onClick={hint} />
          )}
          <Choice label="Close" keys="Esc" onClick={closeLine} />
        </>
      }
    >
      {lineSays}
      {line.how && (
        <span className="block">
          <How {...line.how} />
        </span>
      )}
    </FloatingGhost>
  );
  const hintBubble = ghost && answers && picture && shown && (
    <FloatingGhost
      size={size}
      stage={stageRef}
      label="Hint"
      overBoard
      says={picture.text}
      targets={[
        // “If Sam were here”
        ...picture.could.flatMap(({ assumed, cells }) =>
          assumed ? cells : [],
        ),
        ...shown.emptied,
        ...(picture.out?.cells ?? []),
        ...shown.amiss,
        ...picture.lit,
      ]
        .slice(0, 1)
        .map(pointAt.cell)}
      needed={[
        ...shown.emptied,
        ...picture.could.flatMap(({ cells }) => cells),
        ...(picture.out?.cells ?? []),
        ...shown.amiss,
      ].map(pointAt.cell)}
      lit={picture.lit.map(pointAt.cell)}
      reading={picture.clues.map(pointAt.clue)}
      controls={
        <>
          {answers.goesOn ? (
            <Choice main label="What then?" keys="H" onClick={goFurther} />
          ) : (
            answers.action && (
              <Choice
                main
                label={labelOf(answers.action)}
                keys="A"
                onClick={takeHint}
              />
            )
          )}
          <Choice label={answers.close} keys="Esc" onClick={closeHint} />
        </>
      }
    >
      {picture.text}
    </FloatingGhost>
  );
  const beatLine = open ? says.say : null;
  const tell = useEffectEvent((text: string, how?: Ways) => {
    play('type', text, GHOST_VOICE);
    const said = [
      reply.current,
      !explains && `${YOUR_TURN}.`,
      text,
      how && (touch ? how.touch : how.keys),
      litText(incident, lit),
    ];
    reply.current = '';
    announce(said.filter(Boolean).join(' '));
  });
  useEffect(() => {
    if (beatLine) tell(beatLine, how);
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- `how` belongs to the line, and only a new line is told
  }, [beatLine]);
  const toldLine = useRef<string | null>(null);
  const tellLine = useEffectEvent(() => {
    if (!line || !lineSays || toldLine.current === line.id) return;
    toldLine.current = line.id;
    onSaid(line.id);
    tell(lineSays, line.how);
  });
  // Not again for the next one picked, though the bubble then has their name
  const lineShown = lineShows ? line.id : null;
  useEffect(() => {
    if (lineShown) tellLine();
  }, [lineShown]);
  const ghostSays = doubted ? (
    <GhostSays
      {...words}
      text={wrongText(incident)}
      choices={[
        {
          label: 'Show me',
          main: true,
          keys: 'H',
          onClick: byKeys => {
            hint();
            if (byKeys) toCursor();
          },
        },
        {
          label: 'Keep looking',
          keys: 'Esc',
          onClick: byKeys => {
            setKeptLookingAt(placements);
            if (byKeys) toCursor();
          },
        },
      ]}
    />
  ) : (
    ending !== null && (
      <GhostSays {...words} text={answered ?? questionText(incident)} />
    )
  );

  const hintRef = useRef<HTMLDivElement>(null);
  const [covered, setCovered] = useState(false);
  useLayoutEffect(() => {
    const top = hintRef.current?.getBoundingClientRect().top;
    const faces = onStage(`[data-point="${pointAt.faces}"]`);
    setCovered(
      top !== undefined &&
        !!faces &&
        top < faces.getBoundingClientRect().bottom - FACE_EDGE,
    );
  }, [ghost, doubted, ending, answered, rows, tall]);

  // What the ghost says comes into sight when it is new: on a stage higher
  // than its window (a page zoomed to 200%) it may be below the edge
  const said = ghost
    ? `${ghost.hint.about} ${ghost.further}`
    : `${doubted} ${ending ?? ''} ${answered ?? ''}`;
  const heard = useRef('');
  useEffect(() => {
    if (heard.current === said) return;
    heard.current = said;
    if (!scrolls) return;
    stageRef.current
      ?.querySelector('[data-slot=speech-bubble]')
      ?.scrollIntoView({ block: 'nearest' });
  }, [said, scrolls]);

  // And once the hint is closed, the page goes back to the cursor
  const hinting = ghost !== null || doubted;
  const hinted = useRef(hinting);
  useEffect(() => {
    const closed = hinted.current && !hinting;
    hinted.current = hinting;
    if (!closed || !scrolls) return;
    const cell = cursorCell();
    if (!cell) return;
    const { top, bottom } = cell.getBoundingClientRect();
    // A figure is taller than its cell
    if (top < bottom - top || bottom > window.innerHeight)
      cell.scrollIntoView({ block: 'center' });
  }, [hinting, scrolls]);

  const plan = (
    <div
      ref={planRef}
      {...handlers}
      onFocus={event => {
        setOnGrid(true);
        if (event.target.matches(':focus-visible')) aim(active);
      }}
      onBlur={({ currentTarget, relatedTarget }) => {
        setOnGrid(false);
        // The focus goes from cell to cell with the cursor
        if (!currentTarget.contains(relatedTarget)) release();
      }}
    >
      <WavingPlan
        incident={incident}
        board={board}
        tags={tags}
        selected={picked}
        ending={ending}
        denied={denied}
        ducking={ducking}
        wave={named === null ? null : { idle, onlyAnswer: pace === 'short' }}
        still={reduced ? ANSWER_AT + (answer?.peak ?? 0) : null}
        onStep={onWave}
        ghost={move}
        onGhostThere={() => setSpoken(saying)}
        lit={lit}
        hint={shown}
        hidesCursor={away || (ghost !== null && !walked)}
        fresh={fresh}
        light={light}
        pointed={figuresPointed}
        // On a short phone the ghost's question lies over the names
        allNames={allNames || (covered && ending === 'asking')}
        landed={landed}
        shaking={shaking}
        showSolution={peeking}
        onLook={lookFrom('board')}
        active={active}
        preview={preview}
        refused={away ? null : refused}
        bare={bare}
        onActiveChange={position => {
          cover();
          setWalked(true);
          look(position);
          aim(position);
        }}
        onPress={press}
        onLongPress={cross}
      />
    </div>
  );

  // On the front wall, where it hides neither a statement nor the keys.
  // The kit would stand it on the tall stage's bar, which is not here
  const notice = <Notification className={cn(tall && '[--bui-bar:0px]')} />;

  const cast = (
    <CastRow
      nameless={covered}
      incident={incident}
      board={board}
      tags={tags}
      selected={picked}
      crossing={crossing && ending === null}
      maybe={canMaybe && ending === null ? maybe : null}
      ending={ending}
      denied={denied}
      pointed={facesPointed}
      canPick={member => ending !== null || mayPick(member)}
      canCross={canCross}
      onSelect={(member, byPointer) =>
        select(member, byPointer && !touch ? 'mouse' : undefined)
      }
      onCross={pickCross}
      onLook={lookFrom('cast')}
    />
  );

  const audible = sound.settings.sound || sound.settings.music;
  const actions = (
    <ActionBar
      variant="framed"
      aria-label="Actions"
      // The room goes to the statements there
      className={short ? 'py-0' : undefined}
    >
      <ActionBarGroup>
        <ActionBarButton
          icon="undo"
          label="Undo"
          keys="U"
          aria-keyshortcuts="U Control+Z Meta+Z"
          data-point={pointAt.button('undo')}
          disabled={history.past.length === 0}
          onClick={back}
        />
        <ActionBarButton
          icon="redo"
          label="Redo"
          keys="R"
          aria-keyshortcuts="R Shift+Control+Z Shift+Meta+Z"
          disabled={history.future.length === 0}
          onClick={forward}
        />
      </ActionBarGroup>
      <ActionBarGroup>
        <ActionBarButton
          icon="hint"
          label="Hint"
          keys="H"
          data-point={pointAt.button('hint')}
          disabled={ending !== null || !canHint}
          onClick={hint}
        />
      </ActionBarGroup>
      {tall && (
        <ActionBarGroup>
          <ActionBarButton
            icon="list"
            label="Statements"
            // How many there are, beside the icon: a phone never shows them
            // all, and a line that says so takes the room of a statement
            data-count={statementCount}
            aria-label={`Statements, ${statementCount} in all`}
            className="after:absolute after:top-[calc(50%-1.25rem)] after:left-[calc(50%+0.9rem)] after:text-[0.8em] after:leading-5 after:content-[attr(data-count)]"
            aria-keyshortcuts="S"
            disabled={statementCount === 0}
            onClick={() => setOverlay('statements')}
          />
        </ActionBarGroup>
      )}
      <ActionBarGroup>
        <ActionBarMenu
          label="More"
          keys="Esc"
          aria-keyshortcuts="Escape"
          open={overlay === 'more'}
          onOpenChange={next => {
            if (next) more();
            // A window it leads to has already taken its place
            else setOverlay(now => (now === 'more' ? null : now));
          }}
        >
          <MenuSwitch checked={allNames} onCheckedChange={setShowNames}>
            Names on the board
          </MenuSwitch>
          <MenuSwitch checked={audible} onCheckedChange={sound.toggle}>
            Sound
          </MenuSwitch>
          <MenuDivider />
          <MenuItem onClick={() => ask('rules')}>How to play</MenuItem>
          <MenuItem onClick={() => ask('options')}>Options</MenuItem>
          <MenuItem onClick={() => ask('restart')}>Restart incident</MenuItem>
          {onSkip && (
            <MenuItem onClick={() => ask('skip')}>Skip Day One</MenuItem>
          )}
          <MenuDivider />
          <MenuItem onClick={onLeave}>Leave</MenuItem>
        </ActionBarMenu>
      </ActionBarGroup>
    </ActionBar>
  );

  const heading = (
    <h2
      {...titleHold}
      className={cn(
        'm-0 text-[1em] font-normal text-(--bui-heading) tall:text-center tall:text-balance',
        titleHold.className,
        short && 'sr-only',
      )}
    >
      <span className="whitespace-nowrap">{incident.id}</span>{' '}
      <span className="text-(--bui-text-bright)">{incident.title}</span>{' '}
      <span className="whitespace-nowrap text-(--bui-muted)">
        {SEVERITY_LABELS[incident.severity]}
      </span>
    </h2>
  );

  const topHeight = useTopRow();
  const most = useBoardMost(incident.board.size);
  const resting = talking && !open && (
    <RestingGhost
      size={incident.board.size}
      onCall={callGhost}
      // Wide, right before the question: the only words in the row that leave room for it are Day One's
      className={tall ? 'top-0 right-0' : 'right-full bottom-0'}
    />
  );

  const goalLine = (
    <p
      data-goal
      className={cn(
        'm-0 text-[1.15em] text-(--bui-primary) tall:text-center tall:text-[0.9em] tall:text-balance',
        // Each pixel here is one a statement lacks
        short && 'leading-none tall:text-[0.84em]',
      )}
    >
      {goalText(incident)}
    </p>
  );

  const enter = crossing ? 'cross out' : maybe ? 'maybe' : 'place';
  const isFull = check !== 'open';
  const forX: [string, string][] =
    canCross && !crossing ? [['cross out', '(X)']] : [];
  const legend = (
    <Legend
      // The name first, then its key, as on the buttons above it
      keys={
        ending !== null
          ? [
              ['move', '(arrows)'],
              ['name them', '(Enter)'],
              ['person', '(1–9)'],
            ]
          : tall
            ? [['move', '(arrows)'], [enter, '(Enter)'], ...forX]
            : [
                ['move', '(arrows)'],
                [enter, '(Enter)'],
                ...forX,
                // No room for both; Options shows the names too
                canMaybe
                  ? [maybe ? 'place' : 'maybe', '(N)']
                  : ['names', '(L)'],
              ]
      }
      className={cn(
        'text-right tall:whitespace-nowrap',
        // One line: an entry that does not fit is left out whole
        'not-tall:max-h-lh not-tall:overflow-hidden not-tall:*:inline-block not-tall:*:whitespace-pre',
      )}
      touch={
        ending
          ? 'Tap who it was'
          : crossing
            ? 'Tap for an X'
            : selected === null
              ? isFull
                ? 'Tap someone to move them'
                : canCross
                  ? 'Hold for an X'
                  : ''
              : maybe
                ? `Tap where ${shortName(nameOf(selected))} might be`
                : canMaybe && waiting
                  ? unsureLine(shortName(nameOf(selected)))
                  : `Tap to place ${shortName(nameOf(selected))}${canCross ? ', hold for an X' : ''}`
      }
    />
  );

  /** With the statements heard so far: the first ones, so an index stays the same */
  const shownClue = pointedOut.find(target => target.kind === 'statement');
  const told = useMemo(
    () => ({ ...incident, clues: incident.clues.slice(0, statementCount) }),
    [incident, statementCount],
  );
  const stressed =
    shownClue?.clue ?? (lineShows && isBesideLine ? beside : null);
  const statements = (
    <StatementLines
      incident={told}
      board={board}
      selected={selected}
      at={looking?.clue ?? null}
      hinted={picture?.clues ?? (stressed === null ? [] : [stressed])}
      pointing={pointing}
      onTick={tick}
      onLook={clue =>
        setLooking(
          clue === null
            ? null
            : {
                clue,
                from: 'statement',
                members: namedIn(incident.clues[clue]!),
              },
        )
      }
      // On the phone the bar's button leads there
      onAll={!tall ? () => setOverlay('statements') : undefined}
      tight={short}
      // Down to the bar: three lines need every pixel
      className={cn('w-full', short && '-mb-related')}
    />
  );

  // The question gets the room; the space stays, so the bar does too
  const lines =
    ending === null && statementCount > 0 ? (
      statements
    ) : (
      <div className="flex-1" />
    );

  return (
    <>
      {named !== null && (
        <div
          aria-hidden
          className="absolute inset-0 z-50 cursor-pointer"
          onClick={skip}
        >
          {!reduced && (
            <span
              className="absolute inset-0 animate-lights-out bg-black opacity-0"
              style={{
                animationDelay: `${WAVE_MS[pace]}ms`,
              }}
            />
          )}
        </div>
      )}
      <div
        className={cn('absolute inset-0', !tall && 'm-auto box-content p-edge')}
        style={
          // Only as large as what is in it, or in a very large window the
          // ghost goes to a corner far from the board
          tall
            ? undefined
            : {
                maxWidth: `calc(${most.width} + ${px(WIDE_GAP + COLUMN_MOST)})`,
                maxHeight: `calc(${px(topHeight)} + ${most.height})`,
              }
        }
      >
        {tall ? (
          <div
            ref={stageRef}
            className={cn(
              'absolute inset-0 flex flex-col items-center px-window',
              short ? 'gap-related pt-joined' : 'gap-regular pt-window',
            )}
          >
            <div className="w-full">
              {heading}
              {goalLine}
            </div>
            <div className="relative">
              {plan}
              {notice}
            </div>
            {cast}
            {short && ghostSays ? (
              // From the bar up, over the faces if it is long: the bar stays put
              <div className="relative min-h-0 w-full flex-1">
                <div
                  ref={hintRef}
                  className="absolute inset-x-0 bottom-0 z-20 min-h-full"
                >
                  {ghostSays}
                </div>
              </div>
            ) : (
              ghostSays
            )}
            {!(short && ghostSays) && lines}
            <div className="w-full" inert={named !== null}>
              {!short && legend}
              <div className="-mx-window">{actions}</div>
            </div>
          </div>
        ) : (
          <div
            ref={stageRef}
            className="absolute inset-0 grid justify-center gap-x-section p-edge"
            style={{
              // Not `auto`, which shrinks below the board where the two don't fit at their most: it then ran under the faces
              gridTemplate: `${px(topHeight)} minmax(0, 1fr) / max-content minmax(0, ${px(COLUMN_MOST)})`,
            }}
          >
            {/* As wide as the board and the column under it, whatever its words: they don't count for the board's own column */}
            <div className="col-span-2 flex w-0 min-w-full items-baseline justify-between gap-section whitespace-nowrap">
              {heading}
              <div className="relative">
                {resting}
                {goalLine}
              </div>
            </div>
            <div className="relative self-start">
              {plan}
              {notice}
            </div>
            <div
              ref={columnRef}
              className={cn('flex min-h-0 min-w-0 flex-col', COLUMN_GAP)}
            >
              {cast}
              {ghostSays && (
                // Room for the bubble's tail under the names
                <div className="pt-regular">{ghostSays}</div>
              )}
              {lines}
              <div
                className={cn('flex flex-col', FOOT_GAP)}
                inert={named !== null}
              >
                {actions}
                <div className="pt-related">{legend}</div>
              </div>
            </div>
          </div>
        )}
        {/* After the stage, never in it: they measure it as they mount, and its ref is set only once its children are */}
        {floating}
        {hintBubble}
        {lineBubble}
      </div>
      {tall && resting}
      {overlay === 'statements' && (
        <StatementsDialog
          incident={told}
          board={board}
          selected={selected}
          onTick={tick}
          onClose={() => setOverlay(null)}
        />
      )}
      {overlay !== null && overlay !== 'more' && overlay !== 'statements' && (
        <MoreWindow
          asked={overlay}
          onClose={() => setOverlay(null)}
          onRestart={onRestart}
          onSkip={onSkip}
        />
      )}
    </>
  );
};

/**
 * The board: the floor plan, the cast under it and the statements, the
 * game's own actions, and the hidden clock, which stops while paused or
 * hidden. Every move goes to the save as it is made
 */
export const BoardScreen = ({ onRestart, ...props }: BoardScreenProps) => {
  const [attempt, setAttempt] = useState(0);
  const { music, cut } = useSound();
  const [hushed, setHushed] = useState(false);
  const wasHushed = useRef(false);
  useEffect(() => {
    if (hushed) {
      wasHushed.current = true;
      cut();
      return;
    }
    if (!wasHushed.current) {
      music(OFFICE_LOOP);
      return;
    }
    const timer = setTimeout(() => music(OFFICE_LOOP), MUSIC_BACK_MS);
    return () => clearTimeout(timer);
  }, [hushed, music, cut]);
  useEffect(() => () => music(null), [music]);
  return (
    <Stage name="Board" wholeWindow>
      <NotificationProvider>
        <Play
          // A restart starts all of the board's state over, the open hint included
          key={attempt}
          restarted={attempt > 0}
          onHush={setHushed}
          {...props}
          onRestart={() => {
            onRestart();
            setAttempt(attempt + 1);
          }}
        />
      </NotificationProvider>
    </Stage>
  );
};
