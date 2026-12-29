import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { type Beat, DAY_ONE_BEATS, DAY_ONE_FILE } from '../incidents/day-one';
import type { Position } from './board';
import { crossingFrom } from './guide';
import { type CastId, parseIncident } from './incident';
import { emptyBoard } from './play';
import { samePosition } from './position';
import {
  beatOf,
  type Command,
  type Game,
  mayPick,
  resume,
  step,
  toldMistake,
} from './step';

const parsed = parseIncident(DAY_ONE_FILE);
if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
const { incident } = parsed;
const rules = { incident, ticksOff: true };
const members = incident.cast.map(({ id }) => id);
const jo = members.find(id => id === 'jo')!;
const cells = incident.board.cells.flat().map(({ position }) => position);

const START = resume(incident, emptyBoard(), 0);
const UNDO: Command = { kind: 'undo' };
const CROSS: Command = { kind: 'pickCross' };
const pick = (member: CastId): Command => ({ kind: 'pick', member });
const press = (position: Position): Command => ({
  kind: 'press',
  position,
  notes: false,
});

/** The same ways on every run */
const seeded = (seed: number) => {
  let state = seed;
  return (below: number) => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return Math.floor(state / 65536) % below;
  };
};

const isSolved = ({ history: { present } }: Game) =>
  members.every(member => {
    const at = present.placements.get(member);
    return at && samePosition(at, incident.solution.get(member)!);
  });
const isFull = ({ history: { present } }: Game) =>
  present.placements.size === members.length;

/** Only what the screen offers: faces that can't be picked and an X that isn't there yet do nothing */
const isOffered = (game: Game, command: Command) => {
  if (command.kind === 'pick') return mayPick(game, command.member, incident);
  if (command.kind === 'pickCross') return game.done! >= crossingFrom;
  return true;
};

const cellOf = (kind: 'desk' | 'sofa') =>
  incident.board.furniture.find(({ type }) => type === kind)!.cells[0]!;

const goalMoves = ({ move, targets }: Beat): Command[] => {
  if (move.kind === 'next') return [{ kind: 'next' }];
  const { goal } = move;
  switch (goal.kind) {
    case 'look':
      return [press(goal.cell)];
    case 'cross':
      return [CROSS, press(goal.cell)];
    case 'place':
      return [pick(goal.member), press(goal.cell)];
    case 'refuse': {
      const lit = targets.find(target => target.kind === 'cells');
      return [pick(goal.member), press(lit!.cells[0]!)];
    }
    case 'fits': {
      const finn = members.find(id => id === 'intern')!;
      return [pick(finn), press(incident.solution.get(finn)!)];
    }
  }
};

/** What a player does who only does what the ghost says */
const told = (game: Game): Command[] => {
  const beat = beatOf(game)!;
  const mistake = toldMistake(game, incident);
  if (!mistake) return goalMoves(beat);
  const { when, target } = mistake;
  if (target?.kind === 'button') return [UNDO];
  if (when.kind === 'crossed') {
    const { crossed } = game.history.present;
    const wrong = when.cells.find(cell =>
      crossed.some(at => samePosition(at, cell)),
    );
    return [CROSS, press(wrong!)];
  }
  const lit = target?.kind === 'cells' && target.cells[0];
  return [pick(when.member), press(lit || incident.solution.get(when.member)!)];
};

/** As the player finds it who left and comes back: the save keeps no history */
const reloaded = ({ history, done }: Game) =>
  resume(incident, history.present, done);

const does = (game: Game, command: Command) =>
  isOffered(game, command) ? step(game, command, rules).game : game;
const follow = (game: Game) => told(game).reduce(does, game);

const stray = (game: Game, below: (n: number) => number): Command => {
  const any = below(8);
  if (any < 2) return pick(members[below(members.length)]!);
  if (any < 5) return press(cells[below(cells.length)]!);
  if (any === 5) return UNDO;
  if (any === 6) return { kind: 'redo' };
  return beatOf(game)?.move.kind === 'next' ? { kind: 'next' } : CROSS;
};

const inWords = (command: Command) =>
  'member' in command
    ? `pick ${command.member}`
    : 'position' in command
      ? `press ${command.position.join(' ')}`
      : command.kind;

const nameOfTold = (game: Game) =>
  `${beatOf(game)?.id}: ${toldMistake(game, incident)?.say}`;

/** What a mistake asks for, and the game won't let the player do */
const impossible = (game: Game): string | null => {
  if (!toldMistake(game, incident)) return null;
  let now = game;
  for (const command of told(game)) {
    if (!isOffered(now, command)) return inWords(command);
    const { game: next, fact } = step(now, command, rules);
    if (fact?.kind === 'refused') return inWords(command);
    if (command.kind === 'undo' && !fact) return inWords(command);
    now = next;
  }
  return null;
};

const WAYS = 6000;
/** Longer than the longest way back from any stray move */
const PATIENCE = 80;

describe('Day One, by what the ghost says after stray moves', () => {
  it('gets finished from every step', () => {
    const below = seeded(7);
    const stuck = new Map<string, string>();
    /** Ways on which Jo sat on the sofa before the statement asked for it */
    let early = 0;
    for (let way = 0; way < WAYS; way++) {
      let game = START;
      const trace: string[] = [];
      const from = way % DAY_ONE_BEATS.length;
      while (game.done! < from) {
        // “Except on seats” invites it
        if (way % 4 === 0 && beatOf(game)?.id === 'desk')
          game = [pick(jo), press(cellOf('sofa'))].reduce(does, game);
        game = follow(game);
      }
      for (let left = 1 + below(12); left > 0 && !isFull(game); left--) {
        if (below(12) === 0) {
          trace.push('reload');
          game = reloaded(game);
          continue;
        }
        const command = stray(game, below);
        if (isOffered(game, command)) trace.push(inWords(command));
        game = does(game, command);
      }
      let refused: string | null = null;
      for (let left = PATIENCE; left > 0 && !isSolved(game); left--) {
        if (beatOf(game) === DAY_ONE_BEATS[game.done!]?.already) early++;
        refused = impossible(game);
        if (refused) break;
        game = follow(game);
      }
      if (isSolved(game)) continue;
      const at = `${nameOfTold(game)} (${refused ?? 'never ends'})`;
      const shortest = stuck.get(at);
      const line = `from ${DAY_ONE_BEATS[from]!.id}: ${trace.join(', ')}`;
      if (!shortest || line.length < shortest.length) stuck.set(at, line);
    }
    assert.deepEqual(Object.fromEntries(stuck), {});
    assert.ok(early > 100, `${early}`);
  });
});
