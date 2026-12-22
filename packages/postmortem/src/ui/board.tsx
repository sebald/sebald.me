'use client';

import {
  ActionBar,
  ActionBarButton,
  ActionBarToggle,
  Legend,
  Notification,
  NotificationProvider,
  type GridPosition,
  useAnnounce,
  useKeydown,
  useKeys,
  useNotify,
  useSound,
  usePixels,
  useReducedMotion,
} from '@sebald/blip-ui';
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
import type { Position } from '../lib/board';
import { isPerson } from '../lib/cast';
import { typeCheat } from '../lib/cheats';
import {
  CHECKLIST,
  type Moment,
  NAMING,
  advance,
  litFor,
} from '../lib/checklist';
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
import { type HintView, hintKey, viewHint } from '../lib/ghost';
import type { CastId, Incident } from '../lib/incident';
import {
  type Action,
  type BoardState,
  type History,
  record,
  redo,
  startHistory,
  undo,
} from '../lib/play';
import {
  cellLabel,
  clueCells,
  crossCell,
  litText,
  namedIn,
  nextUnplaced,
  pressCell,
  refusalText,
} from '../lib/press';
import { blockingAt } from '../lib/rules';
import { lineStart, shortName, tagsOf } from './cast';
import { CastRow } from './cast-row';
import { useCheats, useHold } from './cheats';
import { ChecklistBubble } from './checklist';
import { useHiddenClock } from './clock';
import {
  duckOnDenial,
  duckOnDoubt,
  type EndingPhase,
  NAMED_MS,
  SETTLE_MS,
  SKIP_AFTER_MS,
} from './ending';
import { FloorPlan } from './floor-plan';
import { GhostHint, GhostSays, type HintLevel } from './ghost';
import { FLIGHT_MS, type GhostMove } from './ghost-moves';
import { restingSpot, spotBeside } from './ghost-spot';
import { SEVERITY_LABELS } from './incidents';
import { type Shaker, shakerOf } from './mark-layout';
import { Pause } from './pause';
import { modelOn } from './proto';
import { OFFICE_LOOP, SOUNDS, effectOf } from './sounds';
import { SHORT_ROWS, Stage } from './stage';
import { type Pointing, StatementLines, StatementsDialog } from './statements';
import { cn } from './styles.utils';
import { setShowNames, useShowNames } from './switches';
import { useTrack } from './tracking';

interface BoardScreenProps {
  incident: Incident;
  board: BoardState;
  /** Every change to the board, to keep in the save */
  onChange: (board: BoardState) => void;
  /** A hint opened, by its `hintKey`: again each time the same one is */
  onHint: (hint: string) => void;
  /** Everyone has a place and it does not fit: again each time the same arrangement is up */
  onMiss: () => void;
  /** Someone named who was not the culprit */
  onWrongGuess: () => void;
  /** The culprit named on a board that fits: the incident is resolved */
  onResolve: () => void;
  onPlayed: (ms: number) => void;
  onRestart: () => void;
  /** The solution was shown (`GameProps.cheats`) */
  onPeek?: () => void;
  onLeave: () => void;
  onSkip?: () => void;
  /** Day One only: how many onboarding checklist items are done */
  checklist?: number;
  onChecklist?: (done: number) => void;
}

type Overlay = 'pause' | 'statements' | null;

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

/**
 * The scale from which the bar's seven names with their keys fit one line,
 * the focus cursor between them. On a smaller wide stage only the names
 * show, so the bar never takes a second line
 */
const KEYS_FROM = 2.95;

const TOOL =
  'aria-pressed:bg-(--bui-surface-light) aria-pressed:shadow-[inset_0_calc(var(--px)*1)_0_var(--bui-text-bright)] px-related tall:px-0 tall:pt-joined';

/** Keys that say nothing on their own, nor move past the ending */
const MODIFIERS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'Tab']);

/** The board inside its stage, where `useNotify` and `useAnnounce` reach */
const Play = ({
  incident,
  board: saved,
  onChange,
  onHint,
  onMiss,
  onWrongGuess,
  onResolve,
  onPlayed,
  onRestart,
  onPeek,
  onLeave,
  onSkip,
  checklist,
  onChecklist,
  restarted,
}: BoardScreenProps & { restarted: boolean }) => {
  const { tall, rows, scale, scrolls } = usePixels();
  const short = tall && rows < SHORT_ROWS;
  const notify = useNotify();
  const announce = useAnnounce();
  const track = useTrack();
  const sound = useSound();
  const tags = useMemo(() => tagsOf(incident.cast), [incident.cast]);

  const [history, setHistory] = useState<History>(() => startHistory(saved));
  const board = history.present;
  const [landed, setLanded] = useState<CastId | null>(null);
  const [shaking, setShaking] = useState<(Shaker & { press: number }) | null>(
    null,
  );
  const [model] = useState(modelOn);
  const [selected, setSelected] = useState<CastId | null>(() =>
    model === 'cell' ? null : nextUnplaced(incident, saved, null),
  );
  /** The X is in the player's hand, not a person */
  const [crossing, setCrossing] = useState(false);
  /** Cell first: the cell the next face or X goes to */
  const [chosen, setChosen] = useState<Position | null>(null);
  const [notes, setNotes] = useState(false);
  const [active, setActive] = useState<GridPosition>([1, 1]);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [ghost, setGhost] = useState<{
    view: HintView;
    level: HintLevel;
  } | null>(null);
  const [done, setDone] = useState(checklist);
  // Several moments can come from one press (a look, then a refusal)
  // before the next render
  const doneRef = useRef(checklist);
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

  const { pause: hush } = sound;
  useEffect(() => hush(overlay === 'pause'), [hush, overlay]);

  const hear = (moment?: Moment, on: BoardState = board) => {
    if (doneRef.current === undefined) return;
    const next = advance(incident, on, doneRef.current, moment);
    if (next === doneRef.current) return;
    doneRef.current = next;
    setDone(next);
    onChecklist?.(next);
    const item = CHECKLIST[next];
    if (item) announce(`Onboarding: ${item.title}. ${item.say}`);
  };

  // Stopped once the culprit is named, so the time is in the save before
  // the run ends
  useHiddenClock(overlay !== 'pause' && named === null, onPlayed);

  const { placements } = board;
  const check = useMemo(() => checkBoard(incident, board), [incident, board]);
  const fits = check === 'fits';
  const settled = settledOn === placements;
  const ending: EndingPhase | null =
    named !== null ? 'named' : fits && settled ? 'asking' : null;
  const doubted =
    check === 'wrong' &&
    settled &&
    keptLookingAt !== placements &&
    ghost === null;

  /**
   * Everyone just got a place: until the ghost speaks nothing but Undo
   * answers, right or wrong, or the difference would tell which it is
   */
  const landing = check !== 'open' && !settled;

  // As it is made, not once the ghost says so: Undo is quicker
  const miss = useEffectEvent(onMiss);
  useEffect(() => {
    if (check === 'wrong') miss();
  }, [check, placements]);

  const settle = useEffectEvent(() => {
    setSettledOn(placements);
    if (!fits) {
      sound.effect(SOUNDS.doubt);
      announce(wrongText(incident));
      return;
    }
    const item = doneRef.current;
    hear({ kind: 'fits' });
    // The checklist's ghost types its question, a sound of its own, and
    // the item coming up is announced with it
    if (doneRef.current !== NAMING) sound.effect(SOUNDS.fits);
    if (doneRef.current === item) announce(questionText(incident));
  });
  useEffect(() => {
    // Under a window nobody would hear it
    if (!landing || overlay !== null) return;
    const timer = setTimeout(() => settle(), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [landing, overlay, placements]);

  const resolved = useRef(false);
  /** When the last press that named someone, or cut the flight to them short, was made */
  const namedAt = useRef(0);
  const finish = () => {
    if (resolved.current) return;
    resolved.current = true;
    onResolve();
  };
  const skip = () => {
    if (!isDoubleTap()) finish();
  };
  const finishInTime = useEffectEvent(finish);
  useEffect(() => {
    if (named === null) return;
    const timer = setTimeout(() => finishInTime(), NAMED_MS);
    return () => clearTimeout(timer);
  }, [named]);

  const isDoubleTap = () =>
    performance.now() - namedAt.current <= SKIP_AFTER_MS;

  /** The ghost is beside them: the answer */
  const land = () => {
    if (flight === null) return;
    setFlight(null);
    if (answerBy(incident, board, flight) === 'right') {
      namedAt.current = performance.now();
      setNamed(flight);
      sound.effect(SOUNDS.solved);
      announce(namedText(incident, flight));
      return;
    }
    setDenied([...denied, flight]);
    sound.effect(SOUNDS.rejected);
    announce(deniedText(incident, flight));
  };
  const reduced = useReducedMotion();
  const landInTime = useEffectEvent(land);
  useEffect(() => {
    if (flight === null || overlay !== null) return;
    const timer = setTimeout(() => landInTime(), reduced ? 0 : FLIGHT_MS);
    return () => clearTimeout(timer);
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

  const commit = (next: History, moment?: Moment) => {
    if (moment?.kind === 'act') sound.effect(effectOf(moment.action));
    setLanded(
      moment?.kind === 'act' && moment.action.kind === 'place'
        ? moment.action.member
        : null,
    );
    setShaking(null);
    setHistory(next);
    setGhost(null);
    setDenied([]);
    setFlight(null);
    onChange(next.present);
    hear(moment, next.present);
  };

  const withLit = (text: string, lit: readonly Position[]) =>
    [text, litText(incident, lit)].filter(Boolean).join(' ');

  const hint = () => {
    if (landing || fits) return;
    setKeptLookingAt(placements);
    if (ghost?.level === 1) {
      setGhost({ ...ghost, level: 2 });
      announce(withLit(ghost.view.explanation, ghost.view.lit));
      if (!ghost.view.action) hear({ kind: 'hint', finished: true });
      return;
    }
    if (ghost?.level === 2 && ghost.view.action) {
      const next = make(ghost.view.action);
      hear({ kind: 'hint', finished: true }, next.present);
      return;
    }
    const found = hintOn({ incident, board });
    const view = viewHint(incident, found);
    onHint(hintKey(board, found));
    setGhost({ view, level: 1 });
    setLooking(null);
    sound.effect(SOUNDS.hint);
    announce(withLit(view.nudge, view.lit));
  };

  const make = (action: Action) => {
    const next = record(history, action);
    commit(next, { kind: 'act', action });
    return next;
  };

  const nameOf = (id: CastId) =>
    incident.cast.find(member => member.id === id)!.name;

  const occupant = (position: Position) =>
    [...placements].find(
      ([, at]) => at[0] === position[0] && at[1] === position[1],
    )?.[0] ?? null;

  const press = (position: Position) => {
    setLooking(null);
    // The grid reports a look only when the cursor moves, not on the cell it is on
    hear({ kind: 'look', position });
    if (point(occupant(position))) return;
    if (model === 'cell') {
      setChosen(position);
      setSelected(occupant(position));
      return;
    }
    if (crossing) {
      putCross(position);
      return;
    }
    put(selected, position);
  };

  const refuse = (shaker: Shaker | null, text: string) => {
    setLanded(null);
    setShaking(last => shaker && { ...shaker, press: (last?.press ?? 0) + 1 });
    sound.effect(SOUNDS.refuse);
    notify(text);
  };

  const putCross = (position: Position) => {
    const there = occupant(position);
    if (there !== null) {
      refuse(
        { kind: 'figure', member: there },
        `${lineStart(nameOf(there))} is here. Pick a face to move someone.`,
      );
      return;
    }
    const furniture = blockingAt(incident.board, position);
    if (furniture) {
      refuse(
        shakerOf({ reason: 'furniture', furniture }, position),
        'Nobody can be here anyway.',
      );
      return;
    }
    cross(position);
  };

  const put = (member: CastId | null, position: Position) => {
    const result = pressCell({
      incident,
      board,
      selected: member,
      notes,
      position,
    });
    switch (result.kind) {
      case 'select':
        setSelected(result.member);
        announce(`${nameOf(result.member)} selected`);
        return;
      case 'refuse': {
        const shaker = shakerOf(result.refusal, position);
        // A figure that shakes is no longer landing: it would drop again after
        setLanded(null);
        setShaking(
          last => shaker && { ...shaker, press: (last?.press ?? 0) + 1 },
        );
        sound.effect(SOUNDS.refuse);
        notify(refusalText(incident, result.refusal));
        hear({ kind: 'refuse', refusal: result.refusal });
        return;
      }
      case 'act': {
        const next = record(history, result.action);
        commit(next, { kind: 'act', action: result.action });
        setSelected(result.select);
        announce(cellLabel(incident, next.present, position));
      }
    }
  };

  const cross = (position: Position) => {
    if (landing || fits) return;
    const action = crossCell(incident, board, position);
    if (!action) return;
    make(action);
    announce(cellLabel(incident, record(history, action).present, position));
  };

  const select = (member: CastId) => {
    setLooking(null);
    if (point(member)) return;
    setCrossing(false);
    const at = chosen ?? (onGrid ? active : null);
    if (model !== 'cell' || !at) {
      setSelected(member);
      return;
    }
    const there = occupant(at);
    if (there !== null && there !== member) {
      refuse(
        { kind: 'figure', member: there },
        refusalText(incident, { reason: 'occupied', by: there }),
      );
      return;
    }
    put(member, at);
    setSelected(member);
    if (!notes && there === null) setChosen(null);
  };

  const pickCross = () => {
    if (landing || fits) return;
    setNotes(false);
    if (model === 'cell') {
      const at = chosen ?? (onGrid ? active : null);
      if (at) putCross(at);
      else notify('Tap a cell first.');
      return;
    }
    setCrossing(true);
    announce('X: a press marks a cell empty');
  };

  const tick = (clue: number) => {
    make({ kind: 'tick', clue });
    announce(
      `${board.ticked.has(clue) ? 'Unticked' : 'Ticked'}: ${incident.clues[clue]!.text}`,
    );
  };

  const back = () => {
    if (history.past.length === 0) return;
    sound.effect(SOUNDS.pickUp);
    commit(undo(history), { kind: 'undo' });
  };
  const forward = () => {
    if (history.future.length === 0) return;
    sound.effect(SOUNDS.place);
    commit(redo(history));
  };

  const pause = useCallback(() => {
    track({ type: 'screen', name: 'pause' });
    setOverlay('pause');
  }, [track]);
  const escape = useCallback(() => {
    if (ghost) setGhost(null);
    else if (doubted) setKeptLookingAt(placements);
    else pause();
  }, [ghost, doubted, placements, pause]);
  useKeys(
    useMemo(() => ({ Escape: escape }), [escape]),
    overlay === null && named === null,
    true,
  );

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
        select(member.id);
        return;
      }
      const keys: Record<string, () => void> = {
        x: () => cross(active),
        n: () => !landing && !fits && setNotes(on => !on),
        u: back,
        r: forward,
        s: () => setOverlay('statements'),
        h: hint,
        l: () => setShowNames(!allNames),
      };
      const run = keys[key];
      if (!run || event.shiftKey) return;
      event.preventDefault();
      run();
    },
    overlay === null && named === null,
  );

  const onActive = onGrid ? occupant(active) : null;
  const seen: Looking | null =
    looking ?? (onActive ? { members: [onActive], from: 'board' } : null);
  // A statement's own names light up in its line only, not in every other one
  const highlight = new Set<CastId>([
    ...(seen && seen.clue === undefined ? seen.members : []),
    ...(selected === null ? [] : [selected]),
  ]);
  const figuresPointed = seen && seen.from !== 'board' ? seen.members : [];
  const facesPointed = seen?.from === 'statement' ? seen.members : [];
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

  // The building is drawn again for each new one
  const lit = useMemo(() => {
    if (ghost) return ghost.view.lit;
    return litFor(incident, done);
  }, [ghost, done, incident]);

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
    named !== null
      ? namedText(incident, named)
      : lastDenied !== undefined && flight === null
        ? deniedText(incident, lastDenied)
        : null;
  const picked = ending === null ? selected : (named ?? flight);
  const { size } = incident.board;
  const move = useMemo((): GhostMove | null => {
    if (!doubted && ending === null) return null;
    const people = [...placements.values()];
    const rest = restingSpot(size, people);
    const beside = (member: CastId) =>
      spotBeside(size, placements.get(member)!, people);
    if (doubted) return { kind: 'doubt', rest };
    if (named !== null) return { kind: 'found', to: beside(named) };
    if (flight !== null) return { kind: 'point', rest, to: beside(flight) };
    if (lastDenied !== undefined)
      return { kind: 'deny', rest, to: beside(lastDenied) };
    return { kind: 'ask', rest };
  }, [size, placements, doubted, ending, named, flight, lastDenied]);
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
  const itemShown = done === NAMING && ending === null ? NAMING - 1 : done;
  const buddy = itemShown !== undefined && (
    <ChecklistBubble
      done={itemShown}
      aside={answered}
      floating={move !== null}
    />
  );
  const ghostSays = doubted ? (
    <GhostSays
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
    ending !== null &&
    done !== NAMING && <GhostSays text={answered ?? questionText(incident)} />
  );

  const hintRef = useRef<HTMLDivElement>(null);
  const [covered, setCovered] = useState(false);
  useLayoutEffect(() => {
    const box = hintRef.current;
    setCovered(!!box && box.offsetHeight > box.parentElement!.clientHeight);
  }, [ghost, doubted, ending, answered, rows, tall]);

  // What the ghost says comes into sight when it is new: on a stage higher
  // than its window (a page zoomed to 200%) it may be below the edge
  const tallRef = useRef<HTMLDivElement>(null);
  const said = ghost
    ? `${ghost.view.nudge} ${ghost.level}`
    : `${done ?? ''} ${doubted} ${ending ?? ''} ${answered ?? ''}`;
  const heard = useRef(said);
  useEffect(() => {
    if (heard.current === said) return;
    heard.current = said;
    if (!scrolls) return;
    tallRef.current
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

  const ghostHint = ghost && (
    <GhostHint
      view={ghost.view}
      level={ghost.level}
      onExplain={hint}
      onDo={hint}
      onClose={() => setGhost(null)}
      className={tall ? 'w-full flex-1' : undefined}
    />
  );

  const plan = (
    <div
      ref={planRef}
      onFocus={() => setOnGrid(true)}
      onBlur={() => setOnGrid(false)}
    >
      <FloorPlan
        incident={incident}
        board={board}
        tags={tags}
        selected={picked}
        ending={ending}
        denied={denied}
        ducking={ducking}
        ghost={move}
        lit={lit}
        light={light}
        pointed={figuresPointed}
        // On a short phone the ghost's question lies over the names
        allNames={allNames || (covered && ending === 'asking')}
        landed={landed}
        shaking={shaking}
        hand={
          model === 'cell' || notes || ending !== null || landing
            ? null
            : crossing
              ? 'cross'
              : selected
        }
        chosen={ending === null ? chosen : null}
        showSolution={peeking}
        onLook={lookFrom('board')}
        active={active}
        onActiveChange={look}
        onPress={press}
        onLongPress={cross}
      />
    </div>
  );

  const cast = (
    <CastRow
      nameless={covered}
      incident={incident}
      board={board}
      tags={tags}
      selected={crossing && model === 'row' ? null : picked}
      crossing={crossing}
      onCross={model === 'bar' || ending !== null ? undefined : pickCross}
      ending={ending}
      denied={denied}
      pointed={facesPointed}
      onSelect={select}
      onLook={lookFrom('cast')}
    />
  );

  const audible = sound.settings.sound || sound.settings.music;
  const key = (name: string) => (scale < KEYS_FROM ? undefined : name);
  const actions = (
    <ActionBar
      aria-label="Actions"
      className={
        tall
          ? 'h-(--bui-bar) items-center justify-between *:min-w-11 *:flex-initial *:text-[0.72em]'
          : 'justify-between gap-0 pl-0 text-[0.85em]'
      }
    >
      <ActionBarButton
        icon="undo"
        label="Undo"
        keys={key('U')}
        aria-keyshortcuts="U Control+Z Meta+Z"
        disabled={history.past.length === 0}
        onClick={back}
      />
      {model === 'bar' && (
        <>
          <ActionBarToggle
            icon="person"
            label="Place"
            className={TOOL}
            pressed={!crossing && !notes}
            disabled={ending !== null}
            onPressedChange={() => {
              setCrossing(false);
              setNotes(false);
            }}
          />
          <ActionBarToggle
            icon="cross"
            label="X"
            className={TOOL}
            pressed={crossing}
            disabled={ending !== null}
            onPressedChange={pickCross}
          />
        </>
      )}
      {!tall && (
        <ActionBarButton
          icon="redo"
          label="Redo"
          keys={key('R')}
          aria-keyshortcuts="R Shift+Control+Z Shift+Meta+Z"
          disabled={history.future.length === 0}
          onClick={forward}
        />
      )}
      <ActionBarToggle
        icon="notes"
        label="Notes"
        keys={key('N')}
        aria-keyshortcuts="N"
        pressed={notes}
        disabled={ending !== null}
        className={model === 'bar' ? TOOL : undefined}
        onPressedChange={on => {
          if (landing) return;
          setNotes(on);
          setCrossing(false);
        }}
      />
      <ActionBarButton
        icon="hint"
        label="Hint"
        keys={key('H')}
        aria-keyshortcuts="H"
        disabled={ending !== null}
        onClick={hint}
      />
      <ActionBarButton
        icon="list"
        label="Statements"
        // How many there are, beside the icon: a phone never shows them
        // all, and a line that says so takes the room of a statement
        data-count={incident.clues.length}
        aria-label={
          tall ? `Statements, ${incident.clues.length} in all` : undefined
        }
        className="tall:after:absolute tall:after:top-[calc(50%-1.25rem)] tall:after:left-[calc(50%+0.9rem)] tall:after:text-[1.1em] tall:after:leading-5 tall:after:content-[attr(data-count)]"
        keys={key('S')}
        aria-keyshortcuts="S"
        onClick={() => setOverlay('statements')}
      />
      <ActionBarButton
        icon="pause"
        label="Pause"
        keys={key('Esc')}
        aria-keyshortcuts="Escape"
        onClick={pause}
      />
      {!tall && model !== 'bar' && (
        <ActionBarButton
          icon={audible ? 'soundOn' : 'soundOff'}
          label="Sound"
          keys={key('M')}
          aria-keyshortcuts="M"
          aria-pressed={audible}
          onClick={sound.toggle}
        />
      )}
    </ActionBar>
  );

  const heading = (
    <h2
      {...titleHold}
      className={cn(
        'm-0 text-[1em] font-normal text-balance text-(--bui-heading) tall:text-center',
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

  const goal = (
    <p
      className={cn(
        'm-0 text-[0.9em] text-balance text-(--bui-primary) tall:text-center',
        // Each pixel here is one a statement lacks
        short && 'text-[0.84em] leading-none',
      )}
    >
      {goalText(incident)}
    </p>
  );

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
            ? // One line's room: the numbers stand under the faces
              [
                ['move', '(arrows)'],
                ['place', '(Enter)'],
                ['empty', '(X)'],
              ]
            : [
                ['move', '(arrows)'],
                ['place', '(Enter)'],
                ['person', '(1–9)'],
                ['empty', '(X)'],
                ['names', '(L)'],
              ]
      }
      className="text-right whitespace-nowrap"
      touch={
        ending
          ? 'Tap who it was'
          : model === 'cell'
            ? chosen
              ? 'Now tap who was here, or the X'
              : 'Tap a cell'
            : crossing
              ? 'Tap a cell to put an X on it'
              : selected === null
                ? 'Pick someone from the cast'
                : `Tap a cell to ${notes ? 'note' : 'place'} ${shortName(nameOf(selected))}`
      }
    />
  );

  const statements = (
    <StatementLines
      incident={incident}
      board={board}
      selected={selected}
      at={looking?.clue ?? null}
      hinted={ghost?.view.clue ?? null}
      pointing={pointing}
      onTick={tick}
      onLook={clue =>
        setLooking(
          clue === null
            ? null
            : {
                clue,
                from: 'statement',
                members: namedIn(incident, incident.clues[clue]!).map(
                  ({ id }) => id,
                ),
              },
        )
      }
      // On the phone the bar's button leads there
      onAll={!tall ? () => setOverlay('statements') : undefined}
      tight={short}
      className="w-full"
    />
  );

  // The question gets the room; the space stays, so the bar does too
  const lines = ending === null ? statements : <div className="flex-1" />;

  return (
    <>
      {named !== null && (
        <div
          aria-hidden
          className="absolute inset-0 z-50 cursor-pointer"
          onClick={skip}
        />
      )}
      {tall ? (
        <div
          ref={tallRef}
          className={cn(
            'absolute inset-0 flex flex-col items-center px-window',
            short ? 'gap-related pt-related' : 'gap-regular pt-window',
          )}
        >
          <div className="w-full">
            {heading}
            {goal}
          </div>
          {plan}
          {cast}
          {ghostHint || (short && ghostSays) ? (
            // From the bar up, over the faces if it is long: the bar stays put
            <div className="relative min-h-0 w-full flex-1">
              <div
                ref={hintRef}
                className="absolute inset-x-0 bottom-0 z-20 min-h-full"
              >
                {ghostHint || ghostSays}
              </div>
            </div>
          ) : (
            ghostSays || buddy
          )}
          {!ghostHint && !(short && ghostSays) && lines}
          <div className="w-full" inert={named !== null}>
            {!short && legend}
            {actions}
          </div>
        </div>
      ) : (
        <div className="absolute inset-0 grid grid-cols-[auto_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto_auto] gap-x-regular gap-y-related px-edge py-window">
          <div className="self-start">{plan}</div>
          <div className="flex min-h-0 flex-col gap-related">
            <div>
              {heading}
              {goal}
            </div>
            {cast}
            {(ghostHint || ghostSays || buddy) && (
              // Room for the bubble's tail under the names
              <div className="pt-regular">
                {ghostHint || ghostSays || buddy}
              </div>
            )}
            {lines}
          </div>
          <div className="col-span-2" inert={named !== null}>
            {actions}
          </div>
          <div className="col-span-2">{legend}</div>
        </div>
      )}
      <Notification />
      {overlay === 'statements' && (
        <StatementsDialog
          incident={incident}
          board={board}
          selected={selected}
          onTick={tick}
          onClose={() => setOverlay(null)}
        />
      )}
      {overlay === 'pause' && (
        <Pause
          onResume={() => setOverlay(null)}
          onRestart={onRestart}
          onLeave={onLeave}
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
  const { music } = useSound();
  useEffect(() => {
    music(OFFICE_LOOP);
    return () => music(null);
  }, [music]);
  return (
    <Stage name="Board">
      <NotificationProvider>
        <Play
          // A restart starts all of the board's state over, the open hint included
          key={attempt}
          restarted={attempt > 0}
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
