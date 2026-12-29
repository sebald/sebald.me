import type { Beat, BeatMistake } from '../incidents/day-one';
import type { Position } from './board';
import { checkPlacement } from './engine';
import {
  advance,
  askedFor,
  beatAt,
  canPick,
  isDone,
  mistakeOn,
  type Moment,
  onlyLooks,
} from './guide';
import type { CastId, Incident } from './incident';
import {
  act,
  type Action,
  type BoardState,
  type History,
  record,
  redo,
  startHistory,
  undo,
} from './play';
import { nextUnplaced, type PressRefusal, pressCell } from './press';
import { reopened, tickOff } from './tick-off';

/** What a move can change: the board with its history, who is picked, and how far Day One is */
export interface Game {
  history: History;
  /** Stays while the X is picked, for the statements */
  selected: CastId | null;
  /** The X is picked instead of a person */
  crossing: boolean;
  /** The one selected is a maybe: picked twice, or with the N key */
  twice: boolean;
  /** The last placement, until another move or pick */
  last: {
    member: CastId;
    /** Who the game picked by itself after it */
    next: CastId | null;
    /** Who was placed right before, when `member` was the game's pick */
    before: CastId | null;
  } | null;
  /** Day One only: how many of its beats are done */
  done?: number;
  /** The board as the beat found it: its own line comes before a mistake on that one with `afterOwnLine` */
  foundBy: BoardState | null;
}

export type Command =
  /** `notes` for a maybe */
  | { kind: 'press'; position: Position; notes: boolean }
  /** A hint's step, as the player's press would make it, but their pick stays unless it got placed */
  | { kind: 'help'; action: Action }
  | { kind: 'do'; action: Action }
  | { kind: 'undo' }
  | { kind: 'redo' }
  | { kind: 'look'; position: Position }
  /** On from a beat that only tells something */
  | { kind: 'next' }
  | { kind: 'pick'; member: CastId }
  | { kind: 'pickCross' }
  | { kind: 'maybe'; on: boolean }
  /** A face pressed that picks nobody new: two placements are no longer in a row */
  | { kind: 'pass' };

interface Moved {
  kind: 'moved';
  before: BoardState;
  after: BoardState;
  /** Who the game picked for the player, if someone new */
  next: CastId | null;
}

/** What a command came to, for the ear, the eye and the save */
export type Fact =
  | (Moved & { how: 'played' | 'helped'; action: Action })
  | (Moved & {
      how: 'undone';
      /** Who the player may have wanted to place, when the game had picked someone else */
      meant: CastId | null;
    })
  | (Moved & { how: 'redone' })
  | { kind: 'picked'; member: CastId }
  | { kind: 'refused'; refusal: PressRefusal };

export interface Turn {
  game: Game;
  /** Null where nothing happened that anyone has to be told */
  fact: Fact | null;
}

interface Rules {
  incident: Incident;
  /** The player's setting: statements tick themselves */
  ticksOff: boolean;
}

export const beatOf = ({
  done,
  history,
}: Pick<Game, 'done' | 'history'>): Beat | null =>
  done === undefined ? null : beatAt(done, history.present);

type Told = Pick<Game, 'done' | 'history' | 'foundBy'>;

/** What the ghost says instead of the beat */
export const toldMistake = (
  game: Told,
  incident: Incident,
): BeatMistake | null => {
  const beat = beatOf(game);
  const board = game.history.present;
  return (
    beat && mistakeOn(beat, incident, board, { isNew: board === game.foundBy })
  );
};

/** Whether Day One lets them be picked now */
export const mayPick = (game: Told, member: CastId, incident: Incident) =>
  canPick(beatOf(game), member, toldMistake(game, incident));

/**
 * A saved board has no history, but Day One's ghost says that Undo takes a
 * mistake back: one the player left with can still be undone
 */
const historyOf = (
  incident: Incident,
  board: BoardState,
  mistake: BeatMistake | null,
): History => {
  const start = startHistory(board);
  if (!mistake || mistake.when.kind === 'missing') return start;
  const member = askedFor(mistake);
  if (member === null) return start;
  return {
    ...start,
    // Their statements were still open then
    past: [reopened(incident, act(board, { kind: 'pickUp', member }))],
  };
};

/** The game as it goes on from a saved board */
export const resume = (
  incident: Incident,
  board: BoardState,
  done?: number,
): Game => {
  const beat = beatOf({ done, history: startHistory(board) });
  const game: Game = {
    history: historyOf(
      incident,
      board,
      beat && mistakeOn(beat, incident, board),
    ),
    selected: null,
    crossing: false,
    twice: false,
    last: null,
    done,
    foundBy: null,
  };
  return {
    ...game,
    selected: nextUnplaced(incident, board, null, member =>
      mayPick(game, member, incident),
    ),
  };
};

/** With a mistake to put right a press moves someone, and shows no cell */
const isLooking = (game: Game, incident: Incident) =>
  onlyLooks(beatOf(game)) && toldMistake(game, incident) === null;

const hear = (
  game: Game,
  incident: Incident,
  moment?: Moment,
  was = game.history.present,
): Game => {
  if (game.done === undefined) return game;
  if (moment?.kind === 'look' && !isLooking(game, incident)) return game;
  const board = game.history.present;
  const done = advance(board, game.done, moment, was);
  return done === game.done
    ? game
    : // The next beat is never about another X
      { ...game, done, foundBy: board, crossing: false };
};

/** A press on someone Day One doesn't let be picked now: whoever is picked can't go there either */
const refusedBy = (
  { history, selected }: Game,
  incident: Incident,
  position: Position,
): PressRefusal => {
  if (selected === null) return { reason: 'nobody' };
  const check = checkPlacement({
    incident,
    board: history.present,
    member: selected,
    position,
  });
  if (check.ok) return { reason: 'nobody' };
  const { ok: _ok, ...refusal } = check;
  return refusal;
};

const letGo = (game: Game, incident: Incident): Game =>
  game.selected !== null &&
  isDone(
    beatOf(game),
    game.history.present,
    game.selected,
    toldMistake(game, incident),
  )
    ? { ...game, selected: null }
    : game;

const moved = (game: Game, history: History, incident: Incident) =>
  letGo(
    hear(
      { ...game, history, last: null },
      incident,
      undefined,
      game.history.present,
    ),
    incident,
  );

/**
 * A command on the game: what it is then, and what happened. Everything a
 * move brings with it is in here and nothing is heard or drawn, so one Undo
 * takes all of it back and the order can be tested
 */
export const step = (
  game: Game,
  command: Command,
  { incident, ticksOff }: Rules,
): Turn => {
  const { history, selected } = game;
  const before = history.present;
  const shown = beatOf(game)?.statements ?? incident.clues.length;
  const played = (action: Action) =>
    record(history, action, (was, is) =>
      tickOff(incident, was, is, {
        on: ticksOff,
        shown,
        // Day One has Jo on the floor before Jo's statement is on show
        moved:
          game.done !== undefined && action.kind === 'place'
            ? action.member
            : null,
      }),
    );
  const did = (
    from: Game,
    action: Action,
    how: 'played' | 'helped' = 'played',
  ) => {
    const to = moved(from, played(action), incident);
    const after = to.history.present;
    return {
      game: to,
      fact: { kind: 'moved', how, action, before, after, next: null } as const,
    };
  };

  switch (command.kind) {
    case 'press': {
      const { position, notes } = command;
      const looked = hear(game, incident, { kind: 'look', position });
      if (isLooking(game, incident))
        return {
          game: letGo(looked, incident),
          fact:
            looked === game
              ? { kind: 'refused', refusal: { reason: 'nobody' } }
              : null,
        };
      const pressed = pressCell({
        incident,
        board: before,
        selected,
        crossing: game.crossing,
        notes,
        position,
      });
      const result =
        pressed.kind === 'select' && !mayPick(game, pressed.member, incident)
          ? {
              kind: 'refuse' as const,
              refusal: refusedBy(game, incident, position),
            }
          : pressed;
      if (result.kind === 'select') {
        const { member } = result;
        return {
          game: { ...looked, selected: member, twice: false, last: null },
          fact: { kind: 'picked', member },
        };
      }
      if (result.kind === 'refuse') {
        const { refusal } = result;
        return {
          game: letGo(
            hear(looked, incident, {
              kind: 'refuse',
              member: selected,
              refusal,
            }),
            incident,
          ),
          fact: { kind: 'refused', refusal },
        };
      }
      const { action } = result;
      const { game: to, fact } = did(looked, action);
      // The move may have brought the beat that lets them be picked
      const picks =
        result.select === null || mayPick(to, result.select, incident)
          ? result.select
          : nextUnplaced(incident, fact.after, selected, member =>
              mayPick(to, member, incident),
            );
      const then = letGo({ ...to, selected: picks }, incident);
      if (action.kind !== 'place') return { game: then, fact };
      const { member } = action;
      const next = picks === member ? null : picks;
      const row = game.last?.next === member ? game.last.member : null;
      return {
        game: { ...then, last: { member, next, before: row } },
        fact: { ...fact, next },
      };
    }
    case 'help': {
      const { action } = command;
      if (action.kind !== 'place') return did(game, action, 'helped');
      const result = pressCell({
        incident,
        board: before,
        selected: action.member,
        notes: false,
        position: action.position,
      });
      if (result.kind !== 'act') return { game, fact: null };
      const { game: to, fact } = did(game, result.action, 'helped');
      const picks =
        selected === null || fact.after.placements.has(selected)
          ? result.select
          : selected;
      if (picks === selected) return { game: to, fact };
      return {
        game: { ...to, selected: picks, twice: false },
        fact: { ...fact, next: picks },
      };
    }
    case 'do':
      return did(game, command.action);
    case 'undo':
    case 'redo': {
      const isUndo = command.kind === 'undo';
      const to = isUndo ? undo(history) : redo(history);
      if (to === history) return { game, fact: null };
      const what = {
        kind: 'moved',
        before,
        after: to.present,
        next: null,
      } as const;
      return {
        game: moved(game, to, incident),
        fact: isUndo
          ? { ...what, how: 'undone', meant: game.last?.before ?? null }
          : { ...what, how: 'redone' },
      };
    }
    case 'look': {
      const looked = hear(game, incident, command);
      return {
        // On a phone the look comes before its press, which is then not to
        // move someone still picked
        game: looked === game ? game : letGo(looked, incident),
        fact: null,
      };
    }
    case 'next':
      return {
        game: letGo(hear(game, incident, command), incident),
        fact: null,
      };
    case 'pick':
      if (!mayPick(game, command.member, incident)) return { game, fact: null };
      return {
        game: {
          ...game,
          selected: command.member,
          crossing: false,
          twice: false,
          last: null,
        },
        fact: null,
      };
    case 'pickCross':
      return { game: { ...game, crossing: true, twice: false }, fact: null };
    case 'maybe':
      return {
        game: { ...game, crossing: false, twice: command.on },
        fact: null,
      };
    case 'pass':
      return { game: { ...game, last: null }, fact: null };
    default: {
      const unhandled: never = command;
      return unhandled;
    }
  }
};
