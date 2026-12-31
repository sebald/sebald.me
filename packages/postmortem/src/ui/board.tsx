'use client';

import {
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
} from '@sebald/blip-ui';
import type { Effect } from '@sebald/blip-ui/sound';
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { artFor } from '../assets/art';
import { loadImage } from '../assets/load';
import { GHOST_POSES } from '../assets/manifest';
import type { Beat, BeatMistake, BeatTarget } from '../incidents/day-one';
import { type GhostLine, inWords, sayTo } from '../incidents/ghost-lines';
import type { Position } from '../lib/board';
import { canGoTo } from '../lib/can-go';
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
  askedFor,
  cellsOf,
  crossingFrom,
  goalCell,
  idleOn,
  mistakeOn,
  noteOn,
  onlyLooks,
  pointedOutBy,
} from '../lib/guide';
import { emptiedIn, pictureText } from '../lib/hint-text';
import type { CastId, Incident } from '../lib/incident';
import { capital, namedIn, pickedBy } from '../lib/named';
import type { Action, BoardState } from '../lib/play';
import {
  cellLabel,
  EVERYONE_PLACED,
  crossCell,
  hasMaybes,
  litText,
  nextUnplaced,
  type PressRefusal,
  refusalText,
} from '../lib/press';
import { allCells, samePosition } from '../lib/rules';
import {
  type Picture,
  type ShownHint,
  showHint,
  shownHintKey,
} from '../lib/shown-hint';
import {
  beatOf,
  type Command,
  type Fact,
  type Game,
  mayPick,
  resume,
  step,
  toldMistake,
  type Turn,
} from '../lib/step';
import { useAim } from './aim';
import { answerOf } from './answers';
import { useBareCell } from './bare-cell';
import { BoardActions } from './board-actions';
import { BoardGoal, BoardTitle } from './board-heading';
import { BoardLayout } from './board-layout';
import { BoardLegend } from './board-legend';
import { cardName, shortName } from './cast';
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
import { GhostExits, LeavingGhost } from './ghost-exit';
import {
  besideClue,
  givesWay,
  isAboutPick,
  type LineMoment,
  type Listener,
  lineFor,
  toldClue,
} from './ghost-line';
import { FLIGHT_MS, type GhostMove, SAYS_MS, STEP_MS } from './ghost-moves';
import { preloadGhost } from './ghost-picture';
import { spotBeside, spotOff } from './ghost-spot';
import { GhostWords } from './ghost-words';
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
import { useBoardPixel } from './sprite';
import { SHORT_ROWS, Stage } from './stage';
import { lightOf } from './statement-light';
import { type Pointing, StatementLines, StatementsDialog } from './statements';
import { cn } from './styles.utils';
import {
  setShowNames,
  useShowCanGo,
  useShowNames,
  useTickOff,
} from './switches';
import { useTrack } from './tracking';
import { useAir } from './use-air';
import { useRefused } from './use-refused';
import { useSeat } from './use-seat';
import { TallBoardKept, useTallBoard } from './use-tall-board';
import { WavingPlan } from './waving-plan';

interface OpenHint {
  hint: ShownHint;
  /** A step to make, not a mistake on the board */
  isStep: boolean;
  /** How many pictures on from its first */
  on: number;
}

const pictureOf = ({ hint, on }: OpenHint): Picture =>
  hint.next[on - 1] ?? hint;

/** What the last move left on the floor for a moment */
interface Left {
  landed: CastId | null;
  shaking: (Shaker & { press: number }) | null;
  /** Where a hint's step just wrote its notes */
  fresh: readonly Position[];
}

const NOTHING_LEFT: Left = { landed: null, shaking: null, fresh: [] };

/** What the ghost says after Day One, until the player goes on or closes it */
interface Due {
  line: GhostLine | null;
  /** Who it is about, if not whoever is picked */
  about: CastId | null;
  /** The statement it is about, where it speaks of ticks */
  clue: number | null;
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
  /** A press on it selected someone: their cells are yellow, if they are on show, and not its place */
  hasPicked?: boolean;
}

/** The cells a hint's step writes on */
const notesOf = (action: Action): readonly Position[] =>
  action.kind === 'exclude' || action.kind === 'narrow' ? action.cells : [];

/** Empty ground under a face's last line, in CSS pixels: a bubble may touch that much */
const FACE_EDGE = 1;

/** Keys that say nothing on their own, nor move past the ending */
const MODIFIERS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'Tab']);

const pointsOf = (target: BeatTarget): string[] => {
  switch (target.kind) {
    case 'cast':
      return target.members.map(pointAt.cast);
    case 'statement':
      return [pointAt.clue(target.clue)];
    case 'button':
      return [pointAt.button(target.button)];
    default:
      return cellsOf(target).map(pointAt.cell);
  }
};

/**
 * The faces and the X the player has to pick for it, or the whole board and
 * Hint where they look for the cell themselves
 */
const neededFor = (beat: Beat | null, incident: Incident) => {
  const goal = beat?.move.kind === 'do' ? beat.move.goal : null;
  if (goal?.kind === 'fits')
    return [
      ...allCells(incident.board).map(pointAt.cell),
      pointAt.button('hint'),
    ];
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
  const { names } = useTallBoard();
  const { refuse, showing: refusing, cell: refused } = useRefused();
  const announce = useAnnounce();
  const track = useTrack();
  const sound = useSound();
  const play = useFeedback();
  const touch = useInputKind() === 'touch';

  const [game, setGame] = useState(() => resume(incident, saved, beats));
  const { history, selected, crossing, twice, done } = game;
  const board = history.present;
  const [left, setLeft] = useState<Left>(NOTHING_LEFT);
  const [canMaybe] = useState(() => hasMaybes(incident, saved));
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
  const [due, setDue] = useState<Due>(() => ({
    line: lineOn('opened'),
    about: null,
    clue: null,
  }));
  const setLine = (line: GhostLine | null) => setDue(now => ({ ...now, line }));
  const ticksOff = useTickOff();
  const line = due.line && inWords(due.line, ticksOff);
  const { about, clue: aboutClue } = due;
  const isMoveLine = line?.when.kind === 'undoneNext';
  const isBesideLine = line?.when.kind === 'pickedBeside';
  const isKeysLine = line?.when.kind === 'clickedFaces';
  const meet = (member: CastId, clicks = 0) => {
    const met = lineOn(clicks > 0 ? 'clicked' : 'picked', {
      picked: member,
      clicks,
    });
    if (
      line !== null &&
      !isAboutPick(line) &&
      !(met && isAboutPick(met) && givesWay(line))
    )
      return;
    setDue(now => ({
      ...now,
      line: met,
      about: met?.when.kind === 'clickedFaces' ? member : now.about,
    }));
  };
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
  // Day One's ghost points at its cells itself
  const showsCanGo = useShowCanGo() && incident.severity !== 'onboarding';
  /** How often someone already selected was asked for again, whose statements the player may have scrolled away */
  const [askedAgain, setAskedAgain] = useState(0);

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
  const beat = beatOf(game);
  /**
   * Everyone just got a place: until the ghost speaks nothing but Undo
   * answers, right or wrong, or the difference would tell which it is
   */
  const landing = check !== 'open' && !settled;
  const mistake = ending === null ? toldMistake(game, incident) : null;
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
  useEffect(() => onHush(isNaming), [isNaming, onHush]);

  // While the player still wonders who it was, or the lights go on in an empty room
  useEffect(() => {
    if (fits && !reduced) preloadReveal(incident);
  }, [fits, reduced, incident]);

  const target = incident.cast.find(({ id }) => id === incident.target)!;
  const answer = answerOf(target.character);
  /** Everyone's lights are on again: the ghost says who it was */
  const [waved, setWaved] = useState(false);
  /** A colleague, picked at random, who sits the wave out with the culprit */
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

  /** What a press came to, for what the ghost says to it: the kit reads only the last thing said */
  const [reply, setReply] = useState('');
  const say = (text: string) => {
    setReply(text);
    announce(text);
  };

  /** Everything a move sets off, in this order; what it changes on the board is in `step` */
  const onMoved = (fact: Fact & { kind: 'moved' }) => {
    const { how, before, after } = fact;
    const action = 'action' in fact ? fact.action : null;
    const placed = action?.kind === 'place' ? action.member : null;
    sound.effect(
      action
        ? effectOf(action)
        : how === 'undone'
          ? SOUNDS.pickUp
          : SOUNDS.place,
    );
    setLeft({
      landed: placed,
      shaking: null,
      fresh: how === 'helped' && action ? notesOf(action) : [],
    });
    setGhost(null);
    // Statements can be ticked while the ghost asks: only a move makes it
    // another question
    if (after.placements !== before.placements) {
      setDenied([]);
      setFlight(null);
    }
    onChange(after);
    if (placed !== null) {
      const clue = toldClue(incident, placed, before, after, ticksOff);
      const met = lineOn('picked', { picked: fact.next });
      setDue({
        line: met ?? lineOn('placed', { told: clue }),
        about: placed,
        clue,
      });
    } else if (action?.kind === 'tick' && isTickLine) setLine(null);
    else if (how === 'undone') {
      const met = fact.meant && lineOn('undoneNext');
      if (met || isMoveLine)
        setDue(now => ({ ...now, line: met, about: fact.meant }));
    }
    tellMove(fact);
  };
  const tellMove = (fact: Fact & { kind: 'moved' }) => {
    const { how, before, after, next } = fact;
    if (how === 'undone' || how === 'redone')
      return say(
        `${how === 'undone' ? 'Undone' : 'Redone'}. ${changeText(incident, before, after)}`,
      );
    const { action } = fact;
    if (action.kind === 'place')
      return say(
        [
          `${cellLabel(incident, after, action.position)}.`,
          tickedText(before, after),
          next && `${capital(nameOf(next))} is next.`,
        ]
          .filter(Boolean)
          .join(' '),
      );
    if (action.kind === 'tick')
      return announce(
        `${after.ticked.has(action.clue) ? 'Ticked' : 'Unticked'}: ${incident.clues[action.clue]!.text}`,
      );
    if (how === 'helped') return announce(`${labelOf(action)}: done`);
    say(changeText(incident, before, after));
  };
  /** The game as it is, before it is drawn too: the next press may be there first */
  const latest = useRef(game);
  /** The one way to change the game, so what is drawn, saved and said comes from the same one */
  const send = (command: Command): Turn => {
    const { done: was } = latest.current;
    const turn = step(latest.current, command, { incident, ticksOff });
    latest.current = turn.game;
    setGame(turn.game);
    if (turn.fact?.kind === 'moved') onMoved(turn.fact);
    if (turn.game.done !== undefined && turn.game.done !== was)
      onBeats?.(turn.game.done);
    return turn;
  };

  /** Day One shows its statements one by one, and a hint reads them all */
  const statementCount = beat ? beat.statements : incident.clues.length;
  const canHint = statementCount === incident.clues.length;
  const canCross = done === undefined || done >= crossingFrom;

  const hint = () => {
    if (landing || fits || !canHint) return;
    setKeptLookingAt(placements);
    if (ghost) {
      if (answersTo(ghost).goesOn) goFurther();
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
    const shown = { hint: view, isStep: found.kind === 'step', on: 0 };
    setGhost(shown);
    setWalked(false);
    setLooking(null);
    sound.effect(SOUNDS.hint);
    tellHint(shown);
  };
  const closeHint = () => {
    leaveGhost();
    setGhost(null);
  };
  const goFurther = () => {
    if (!ghost) return;
    const shown = { ...ghost, on: ghost.on + 1 };
    setGhost(shown);
    tellHint(shown);
  };
  /** What the open hint can be answered with; its step comes with the last picture */
  const answersTo = (open: OpenHint) => {
    const { hint, isStep, on } = open;
    const goesOn =
      on < hint.next.length && (pictureOf(open).asks ? 'Who?' : 'What then?');
    return {
      goesOn,
      action: goesOn ? null : hint.action,
      // “Got it” leaves open whether the ghost has done the step
      close: isStep && !goesOn ? 'I’ll do it myself' : 'Got it',
    };
  };
  const tellHint = (shown: OpenHint) => {
    const { goesOn, action, close } = answersTo(shown);
    announce(
      [
        pictureText(incident, pictureOf(shown)),
        !touch && goesOn && `H: ${goesOn}`,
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
    if (!send({ kind: 'help', action }).fact) setGhost(null);
  };
  const labelOf = (action: Action) =>
    action.kind === 'place'
      ? `Place ${cardName(memberOf(action.member), tall)}`
      : 'Add the X';

  const memberOf = (id: CastId) =>
    incident.cast.find(member => member.id === id)!;
  const nameOf = (id: CastId) => memberOf(id).name;
  /** The number that picks them, while it is one digit */
  const keyOf = (id: CastId) =>
    incident.cast.findIndex(member => member.id === id) + 1;

  const waiting = selected !== null && !placements.has(selected);
  const maybe = canMaybe && twice && waiting && !crossing && ending === null;

  const occupant = (position: Position) =>
    [...placements].find(([, at]) => samePosition(at, position))?.[0] ?? null;

  const { bare, strip, cover } = useBareCell();
  const { aimed, over, aim, release, unaim, handlers } = useAim(position => {
    cover();
    setActive([...position]);
  });
  const reveal = () => {
    cover();
    aim(active);
    toCursor();
  };
  const { away, show } = useCursorAway({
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
    onReveal: reveal,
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

  const onStage = (selector: string) =>
    stageRef.current?.querySelector(selector) ?? null;
  const atPoint = (name: string) =>
    onStage(`[data-point="${CSS.escape(name)}"]`);
  /** Where a refusal's label points: at the cell, or at what to pick first, where nothing is wrong with the cell */
  const pointsAt = (
    refusal: PressRefusal,
    position: Position,
    text: string,
    now: Beat | null,
  ): { at: Element | null; cell: Position | null } => {
    const at = atPoint(pointAt.cell(position));
    if (refusal.reason !== 'nobody')
      return { at, cell: hasSign(refusal) ? position : null };
    if (text === EVERYONE_PLACED) return { at: null, cell: null };
    const goal = now?.move.kind === 'do' ? now.move.goal.kind : null;
    if (goal === 'look') return { at, cell: position };
    if (goal === 'cross')
      return { at: atPoint(pointAt.button('x')), cell: null };
    const face = now?.targets.find(target => target.kind === 'cast');
    return {
      at: atPoint(face ? pointAt.cast(face.members[0]!) : pointAt.faces),
      cell: null,
    };
  };

  /** Day One names who to pick, or says nothing where it asks for no pick */
  const nobodyText = (now: Game): string | undefined => {
    const at = beatOf(now);
    const isNobodyLeft =
      nextUnplaced(incident, board, null, member =>
        mayPick(now, member, incident),
      ) === null;
    if (!at) {
      return isNobodyLeft
        ? EVERYONE_PLACED
        : refusalText(incident, { reason: 'nobody' });
    }
    const told = toldMistake(now, incident);
    const own = idleOn(at, told);
    if (own || (isNobodyLeft && !told)) return own;
    return refusalText(incident, { reason: 'nobody' });
  };

  const press = (position: Position) => {
    setLooking(null);
    // The grid reports a look only when the cursor moves, not on the cell it is on
    if (point(occupant(position))) return void send({ kind: 'look', position });
    const { game: now, fact } = send({ kind: 'press', position, notes: maybe });
    switch (fact?.kind) {
      case 'picked':
        meet(fact.member);
        if (isMoveLine && fact.member === about) setLine(null);
        announce(`${nameOf(fact.member)} selected`);
        return;
      case 'refused': {
        const { refusal } = fact;
        const shaker = shakerOf(refusal, position);
        // A figure that shakes is no longer landing: it would drop again after
        setLeft(({ shaking, fresh }) => ({
          landed: null,
          shaking: shaker && { ...shaker, press: (shaking?.press ?? 0) + 1 },
          fresh,
        }));
        // A press that would look, with a mistake to put right first
        const isMending = mistake !== null && onlyLooks(beat);
        const text =
          (isMending ? undefined : noteOn(beat, position)) ??
          (refusal.reason === 'nobody'
            ? nobodyText(now)
            : refusalText(incident, refusal));
        if (!text) return;
        refuse({
          text,
          ...pointsAt(refusal, position, text, beatOf(now)),
          avoid: () => [
            shaker?.kind === 'figure'
              ? onStage(`[data-figure="${CSS.escape(shaker.member)}"]`)
              : null,
            onStage('[data-ghost]'),
          ],
        });
        return;
      }
      case 'moved':
        unaim(position);
        if ('action' in fact && fact.action.kind === 'cross') strip(position);
        else cover();
    }
  };

  const cross = (position: Position) => {
    if (landing || fits || !canCross) return;
    const action = crossCell(incident, board, position);
    if (!action) return;
    send({ kind: 'do', action });
    unaim(position);
    strip(position);
  };

  const select = (member: CastId, by?: 'mouse' | 'number') => {
    setLooking(null);
    if (point(member) || !mayPick(game, member, incident))
      return void send({ kind: 'pass' });
    if (member === selected && showsCanGo) setAskedAgain(askedAgain + 1);
    if (member === selected && !crossing) {
      send({ kind: 'pass' });
      return switchMaybe(!maybe);
    }
    send({ kind: 'pick', member });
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
    send({ kind: 'maybe', on });
    if (line?.when.kind === 'openedSeverity') setLine(null);
    announce(`${on ? 'Maybe' : 'Place'} ${shortName(nameOf(selected))}`);
  };

  const pickCross = () => {
    if (landing || fits || !canCross) return false;
    send({ kind: 'pickCross' });
    return true;
  };
  /** Enter comes next, so it goes to the cursor's cell and not to the face last clicked */
  const pickCrossByKey = () => {
    if (!pickCross()) return;
    show();
    reveal();
    announce('Cross out selected');
  };

  const tick = (clue: number) =>
    send({ kind: 'do', action: { kind: 'tick', clue } });
  const back = () => send({ kind: 'undo' });
  const forward = () => send({ kind: 'redo' });

  const more = () => {
    track({ type: 'screen', name: 'pause' });
    setOverlay('more');
  };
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
    const { game: now } = send({ kind: 'next' });
    // The button stays while the next bubble has it too
    if (beatOf(now)?.move.kind !== 'next') leaveGhost();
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
    setLine(line && !isAboutPick(line) ? lineOn('picked') : null);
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

  const peekHold = useHold(cheats ? togglePeek : undefined);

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
        x: pickCrossByKey,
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
  const lookAtStatement = (clue: number | null, hasPicked = false) =>
    setLooking(
      clue === null
        ? null
        : {
            clue,
            hasPicked,
            from: 'statement',
            members: namedIn(incident.clues[clue]!),
          },
    );
  const locate = (member: CastId) => {
    setLooking({ members: [member], from: 'statement' });
    announce(`${capital(nameOf(member))}: ${whereIs(member)}`);
  };
  const pointing: Pointing = {
    highlight,
    whereIs,
    onPoint: locate,
    onPress: (index, by, member) => {
      if (ghost || incident.severity === 'onboarding') {
        if (by === 'mouse') return tick(index);
        if (member !== undefined) return locate(member);
        return lookAtStatement(looking?.clue === index ? null : index);
      }
      const pick = pickedBy(incident.clues[index]!, placements, selected);
      const hasPicked = pick !== null;
      // A repeated face press toggles Maybe. Another press on a statement never does
      const isNew = hasPicked && (pick !== selected || crossing);
      if (isNew) {
        select(pick);
        announce(`${capital(nameOf(pick))} selected`);
      }
      const isAgain =
        // The mouse is still on it, so it puts nothing away
        by === 'touch' &&
        looking?.clue === index &&
        !isNew &&
        !(hasPicked && showsCanGo);
      if (isAgain) lookAtStatement(null);
      else lookAtStatement(index, hasPicked);
    },
  };
  const lookFrom = (from: Looking['from']) => (member: CastId | null) =>
    setLooking(member ? { members: [member], from } : null);

  const answers = ghost && answersTo(ghost);
  const picture = ghost && pictureOf(ghost);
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
      ? pointedOutBy(says, board).flatMap(target => cellsOf(target))
      : [];
  }, [ghost, open, says, board]);

  // Under a hint only its own tape lies on the floor
  const looked =
    ghost || (looking?.hasPicked && showsCanGo) ? undefined : looking?.clue;
  const light = useMemo(
    () =>
      looked === undefined ? null : lightOf(incident, incident.clues[looked]!),
    [looked, incident],
  );

  // Ticks and maybes make a new board, but leave these two as they are
  const { crossed } = board;
  const canGo = useMemo(
    () =>
      showsCanGo && selected !== null
        ? canGoTo(incident, { placements, crossed }, selected)
        : null,
    [showsCanGo, incident, placements, crossed, selected],
  );

  const look = (position: GridPosition) => {
    setActive(position);
    send({ kind: 'look', position });
  };

  const lastDenied = denied.at(-1);
  const found = named !== null && waved ? namedText(incident, named) : null;
  const answered =
    lastDenied !== undefined && flight === null
      ? deniedText(incident, lastDenied)
      : null;
  const picked = ending === null ? selected : (named ?? flight);
  const { size } = incident.board;
  const boardArt = useBoardPixel(size);
  const seatRef = useRef<HTMLSpanElement>(null);
  const rest = useSeat(stageRef, seatRef, boardArt, doubted || ending !== null);
  const peopleAt = useMemo(() => [...placements.values()], [placements]);
  const move = useMemo((): GhostMove | null => {
    if (!rest || (!doubted && ending === null)) return null;
    const beside = (member: CastId) =>
      spotBeside(size, placements.get(member)!, peopleAt);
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
    peopleAt,
    doubted,
    ending,
    named,
    flight,
    lastDenied,
    target,
  ]);
  /** What the ghost says once it is beside its words; who it was it says over the board (`found`) */
  const [saying, saysAfter]: [string | null, number] = doubted
    ? ['doubt', SAYS_MS.doubt]
    : ending !== 'asking' || flight !== null
      ? [null, 0]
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
    preloadGhost(GHOST_POSES);
    // Ahead of time, or the ghost's first steps and the scene's play unseen
    const character = people.find(({ id }) => id === culprit)!.character;
    const art = [
      artFor(`scene/${revealScene}`),
      ...(isPerson(character) ? [artFor(`reveal/${character}`)] : []),
    ];
    // One that fails is asked for again where it shows
    for (const { image } of art) loadImage(image.src).catch(() => {});
  }, [people, culprit, revealScene]);
  const how = beat && !mistake ? beat.how : undefined;
  const goal = beat && goalCell(beat);
  const asked = mistake && askedFor(mistake);
  /** Where the one the ghost asks for has to go, which its bubble may not hide */
  const mending = asked ? incident.solution.get(asked)! : null;
  /**
   * No room for a larger bubble: a low phone, a page zoomed until its stage
   * scrolls, or on any phone Day One's last words, which are the longest and
   * leave the whole board and Hint in sight
   */
  const isLast = beat?.move.kind === 'do' && beat.move.goal.kind === 'fits';
  const low = short || scrolls || (tall && isLast);
  const floating = open && says && (
    <FloatingGhost
      size={incident.board.size}
      stage={stageRef}
      label="Ghost"
      fit={low ? 'low' : 'large'}
      keepsClear={
        isLast ||
        mending !== null ||
        // Between the two a phone has only the faces and other statements
        (tall && goal !== null && pointedOut[0]?.kind === 'statement')
      }
      says={says.say}
      targets={pointedOut
        .slice(0, 1)
        // On a phone there is no room to point at Hint: with the bubble over
        // it the ghost would hide a statement, side by side they hide nothing
        .filter(
          target =>
            !(tall && target.kind === 'button' && target.button === 'hint'),
        )
        .flatMap(target => pointsOf(target))}
      needed={[
        ...pointedOut.slice(1).flatMap(target => pointsOf(target)),
        ...(mending
          ? [pointAt.cell(mending)]
          : [
              ...(goal ? [pointAt.cell(goal)] : []),
              ...neededFor(beat, incident),
            ]),
      ]}
      controls={
        explains ? (
          <Choice key="next" label="Next" keys="G" onClick={goOn} />
        ) : (
          <Choice key="close" label="Close" keys="Esc" onClick={hushGhost} />
        )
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
      case 'pickedCharacter':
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
        // “That leaves only this cell”, not one of those it rules out
        ...(answers.action?.kind === 'place' ? [answers.action.position] : []),
        ...(picture.here ? [picture.here] : []),
        ...(picture.out?.cells ?? []),
        ...shown.amiss,
        ...picture.lit,
      ]
        .slice(0, picture.asks ? undefined : 1)
        .map(pointAt.cell)}
      // Beside a single cell it would hide others, maybe the one that is asked for
      asOne={picture.asks}
      needed={[
        ...shown.emptied,
        ...(picture.here ? [picture.here] : []),
        ...picture.could.flatMap(({ cells }) => cells),
        ...(picture.out?.cells ?? []),
        ...shown.amiss,
        ...(picture.asks ? picture.lit : []),
      ].map(pointAt.cell)}
      lit={picture.lit.map(pointAt.cell)}
      reading={picture.clues.map(pointAt.clue)}
      controls={
        <>
          {answers.goesOn ? (
            <Choice main label={answers.goesOn} keys="H" onClick={goFurther} />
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
      reply,
      !explains && `${YOUR_TURN}.`,
      text,
      how && (touch ? how.touch : how.keys),
      litText(incident, lit),
    ];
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
  // Only what the ghost says to that very press is told after it; later lines
  // stand alone. After both of the above, which read it
  useEffect(() => setReply(''), [reply]);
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
      <GhostSays
        {...words}
        text={answered ?? questionText(incident)}
        isBeside={answered !== null}
      />
    )
  );

  const hintRef = useRef<HTMLDivElement>(null);
  const [covered, setCovered] = useState(false);
  useLayoutEffect(() => {
    const top = hintRef.current?.getBoundingClientRect().top;
    const faces = atPoint(pointAt.faces);
    setCovered(
      top !== undefined &&
        !!faces &&
        top < faces.getBoundingClientRect().bottom - FACE_EDGE,
    );
  }, [ghost, doubted, ending, answered, rows, tall]);

  // What the ghost says comes into sight when it is new: on a stage higher
  // than its window (a page zoomed to 200%) it may be below the edge
  const said = ghost
    ? `${ghost.hint.about} ${ghost.on}`
    : `${doubted} ${ending ?? ''} ${found ?? answered ?? ''}`;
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
        selected={picked}
        ending={ending}
        denied={denied}
        ducking={ducking}
        wave={named === null ? null : { idle, onlyAnswer: pace === 'short' }}
        still={reduced ? ANSWER_AT + (answer?.peak ?? 0) : null}
        onStep={onWave}
        ghost={move}
        ghostSays={
          found !== null &&
          move?.kind === 'found' && (
            <GhostWords
              text={found}
              stage={stageRef}
              move={move}
              art={boardArt}
              culprit={placements.get(incident.culprit)!}
              target={placements.get(target.id)!}
              people={peopleAt}
            />
          )
        }
        onGhostThere={() => setSpoken(saying)}
        lit={lit}
        hint={shown}
        hidesCursor={away || (ghost !== null && !walked)}
        fresh={left.fresh}
        light={light}
        canGo={canGo}
        pointed={figuresPointed}
        // On a short phone the ghost's question lies over the names, or there are none
        allNames={
          allNames || (tall && (covered || !names) && ending === 'asking')
        }
        landed={left.landed}
        shaking={left.shaking}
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
        onRightClick={cross}
      />
    </div>
  );

  // On the front wall, where it hides neither a statement nor the keys.
  // The kit would stand it on the tall stage's bar, which is not here
  const notice = <Notification className={cn(tall && '[--bui-bar:0px]')} />;

  const cast = (
    <CastRow
      nameless={covered && names}
      incident={incident}
      board={board}
      selected={picked}
      next={game.last?.next ?? null}
      crossing={crossing && ending === null}
      maybe={canMaybe && ending === null ? maybe : null}
      ending={ending}
      denied={denied}
      pointed={facesPointed}
      canPick={member => ending !== null || mayPick(game, member, incident)}
      canCross={canCross}
      onSelect={(member, byPointer) =>
        select(member, byPointer && !touch ? 'mouse' : undefined)
      }
      onCross={pickCross}
      onLook={lookFrom('cast')}
    />
  );

  const actions = (
    <BoardActions
      canUndo={history.past.length > 0}
      canRedo={history.future.length > 0}
      canHint={ending === null && canHint}
      open={overlay === 'more'}
      onOpenChange={next => {
        if (next) more();
        // A window it leads to has already taken its place
        else setOverlay(now => (now === 'more' ? null : now));
      }}
      onUndo={back}
      onRedo={forward}
      onHint={hint}
      onAsk={ask}
      onLeave={onLeave}
      canSkip={onSkip !== undefined}
    />
  );

  const resting = talking && !open && (
    <RestingGhost
      size={incident.board.size}
      onCall={callGhost}
      // Wide, right before the question: the only words in the row that leave room for it are Day One's
      className={tall ? 'top-0 right-0' : 'right-full bottom-0'}
    />
  );

  const legend = (
    <BoardLegend
      tool={crossing ? 'cross out' : maybe ? 'maybe' : 'place'}
      canMaybe={canMaybe}
      canCross={canCross}
      isEnding={ending !== null}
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
  // The question gets the room; the space stays, so the bar does too
  const lines =
    ending === null && (statementCount > 0 || tall) ? (
      <StatementLines
        incident={told}
        board={board}
        selected={selected}
        at={looking?.clue ?? null}
        hinted={picture?.clues ?? (stressed === null ? [] : [stressed])}
        askedAgain={askedAgain}
        pointing={pointing}
        onTick={tick}
        onLook={clue => lookAtStatement(clue)}
        // On the phone the list goes on under the finger
        onAll={!tall ? () => setOverlay('statements') : undefined}
        question={goalText(incident)}
        questionHold={peekHold}
        className="w-full"
      />
    ) : (
      <div className="flex-1" />
    );

  return (
    <GhostExits stage={stageRef}>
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
      <BoardLayout
        size={size}
        isOver={named !== null}
        stageRef={stageRef}
        columnRef={columnRef}
        wordsRef={hintRef}
        title={
          <BoardTitle incident={incident} hold={tall ? undefined : peekHold} />
        }
        goal={<BoardGoal incident={incident} />}
        resting={resting}
        plan={
          <>
            {plan}
            {notice}
          </>
        }
        cast={cast}
        ghostSays={ghostSays}
        statements={lines}
        actions={actions}
        legend={legend}
      >
        {floating}
        {hintBubble}
        {lineBubble}
        <LeavingGhost />
      </BoardLayout>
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
    </GhostExits>
  );
};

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
        <TallBoardKept size={props.incident.board.size}>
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
        </TallBoardKept>
      </NotificationProvider>
    </Stage>
  );
};
