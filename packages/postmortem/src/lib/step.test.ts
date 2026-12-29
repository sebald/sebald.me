import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { DAY_ONE_BEATS, DAY_ONE_FILE } from '../incidents/day-one';
import type { Position } from './board';
import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { type CastId, CastIdSchema, parseIncident } from './incident';
import { type BoardState, startHistory } from './play';
import { fromSaved, toSaved } from './save';
import {
  beatOf,
  type Command,
  type Fact,
  type Game,
  resume,
  step,
  toldMistake,
} from './step';

const parsed = parseIncident(inc000);
if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
const { incident } = parsed;

const id = (name: string): CastId => CastIdSchema.parse(name);
const [jo, finn, uwe] = [id('jo'), id('intern'), id('it')];

/** The statement that ticks itself with them */
const about = (member: CastId) =>
  incident.clues.findIndex(({ subject }) => subject === member);

const started = (over: Partial<Game> = {}): Game => ({
  history: startHistory(),
  selected: jo,
  crossing: false,
  twice: false,
  last: null,
  foundBy: null,
  ...over,
});

const press = (...position: [number, number]): Command => ({
  kind: 'press',
  position,
  notes: false,
});
const tick = (clue: number): Command => ({
  kind: 'do',
  action: { kind: 'tick', clue },
});
const UNDO: Command = { kind: 'undo' };
const REDO: Command = { kind: 'redo' };

/** The game after all of them, and what the last one came to */
const after = (commands: Command[], from = started(), ticksOff = true) =>
  commands.reduce<{ game: Game; fact: Fact | null }>(
    ({ game }, command) => step(game, command, { incident, ticksOff }),
    { game: from, fact: null },
  );

const boardOf = ({ game }: { game: Game }) => game.history.present;
const ticks = (turn: { game: Game }) => [...boardOf(turn).ticked].toSorted();
const seats = (turn: { game: Game }) => [...boardOf(turn).placements.keys()];
const movedBy = (fact: Fact | null) => {
  assert.ok(fact?.kind === 'moved');
  return fact;
};

/** Free cells of the board that take Jo, Finn and Uwe in turn */
const cellsFor = (): Position[] => {
  const cells = incident.board.cells.flat().map(({ position }) => position);
  const found: Position[] = [];
  let turn = after([]);
  for (const [row, column] of cells) {
    if (found.length === 3) break;
    const next = after([press(row, column)], turn.game);
    if (next.fact?.kind !== 'moved') continue;
    found.push([row, column]);
    turn = next;
  }
  return found;
};
const [first, second, third] = cellsFor() as [Position, Position, Position];

describe('a step of the game', () => {
  it('places whoever is picked, ticks what is about them and picks the next, all in one', () => {
    const turn = after([press(...first)]);
    assert.deepEqual(boardOf(turn).placements.get(jo), first);
    assert.deepEqual(ticks(turn), [about(jo)]);
    assert.equal(turn.game.selected, finn);
    const fact = movedBy(turn.fact);
    assert.equal(fact.how, 'played');
    assert.equal(fact.next, finn);
    assert.equal(fact.before.ticked.size, 0);
    assert.equal(fact.after, boardOf(turn));
  });

  it('is taken back whole by one Undo, and comes back whole', () => {
    const back = after([press(...first), UNDO]);
    assert.deepEqual([seats(back), ticks(back)], [[], []]);
    assert.equal(back.game.history.past.length, 0);
    const again = after([REDO], back.game);
    assert.deepEqual([seats(again), ticks(again)], [[jo], [about(jo)]]);
    assert.equal(movedBy(again.fact).how, 'redone');
  });

  it('comes to nothing where there is nothing to undo or redo', () => {
    const game = started();
    for (const command of [UNDO, REDO]) {
      const turn = after([command], game);
      assert.equal(turn.fact, null);
      assert.equal(turn.game, game);
    }
  });

  it('keeps what the player ticks or unticks by hand', () => {
    const opened = after([press(...first), tick(about(jo))]);
    assert.deepEqual(ticks(opened), []);
    assert.deepEqual(ticks(after([press(...second)], opened.game)), [
      about(finn),
    ]);
    const own = after([
      tick(about(jo)),
      press(...first),
      { kind: 'pick', member: jo },
      press(...first),
    ]);
    assert.deepEqual([seats(own), ticks(own)], [[], [about(jo)]]);
  });

  it('leaves who is picked and where everyone is alone as a statement is ticked', () => {
    const ticked = after([press(...first), tick(3)]);
    assert.equal(ticked.game.selected, finn);
    assert.equal(
      movedBy(ticked.fact).before.placements,
      movedBy(ticked.fact).after.placements,
    );
  });

  it('ticks nothing with the option off, but what ticked itself still goes with its person', () => {
    assert.deepEqual(ticks(after([press(...first)], started(), false)), []);
    const { game } = after([press(...first)]);
    const pickUp: Command[] = [{ kind: 'pick', member: jo }, press(...first)];
    assert.deepEqual(ticks(after(pickUp, game, false)), []);
  });

  it('goes on the same from a board that was saved and loaded', () => {
    const { game } = after([press(...first)]);
    const loaded = fromSaved(incident, toSaved(game.history.present));
    const from = started({ history: startHistory(loaded), selected: jo });
    const turn = after([press(...first)], from);
    assert.deepEqual([seats(turn), ticks(turn)], [[], []]);
  });

  it('makes two moves in a row, and never changes what it was given', () => {
    const start = started();
    const was = structuredClone(start);
    const turn = after([press(...first), press(...second)], start);
    assert.deepEqual(seats(turn), [jo, finn]);
    assert.equal(turn.game.history.past.length, 2);
    assert.deepEqual(start, was);
  });

  it('knows whom the player may have meant, only right after two in a row', () => {
    const two = [press(...first), press(...second)];
    const meant = (commands: Command[]) => {
      const fact = movedBy(after([...commands, UNDO]).fact);
      return fact.how === 'undone' ? fact.meant : undefined;
    };
    assert.equal(meant(two), jo);
    assert.equal(meant([press(...first)]), null);
    assert.equal(meant([...two, tick(3)]), null);
    assert.equal(meant([...two, { kind: 'pass' }]), null);
    // Picked by the player, not by the game
    const [one, other] = two as [Command, Command];
    assert.equal(meant([one, { kind: 'pick', member: finn }, other]), null);
  });

  it('picks a figure, or says why a cell takes nobody, and leaves the board', () => {
    const { game } = after([press(...first)]);
    const picked = after([press(...first)], game);
    assert.deepEqual(picked.fact, { kind: 'picked', member: jo });
    const refused = after([press(...first)], { ...game, crossing: true });
    assert.equal(refused.fact?.kind, 'refused');
    for (const turn of [picked, refused])
      assert.equal(turn.game.history, game.history);
  });

  it('places for the player without taking whom they have picked', () => {
    const help: Command = {
      kind: 'help',
      action: { kind: 'place', member: uwe, position: third },
    };
    const turn = after([help]);
    assert.deepEqual([turn.game.selected, seats(turn)], [jo, [uwe]]);
    const fact = movedBy(turn.fact);
    assert.deepEqual(
      [fact.how, fact.next, turn.game.last],
      ['helped', null, null],
    );
    // They were the one picked: the next is
    const theirs = after([{ kind: 'pick', member: uwe }, help]);
    assert.equal(theirs.game.selected, movedBy(theirs.fact).next);
    assert.notEqual(theirs.game.selected, uwe);
  });

  it('has the X, a maybe and a person exclude each other', () => {
    const tool = (commands: Command[]) => {
      const { crossing, twice } = after(commands).game;
      return { crossing, twice };
    };
    const maybe: Command = { kind: 'maybe', on: true };
    const cross: Command = { kind: 'pickCross' };
    assert.deepEqual(tool([maybe]), { crossing: false, twice: true });
    assert.deepEqual(tool([maybe, cross]), { crossing: true, twice: false });
    assert.deepEqual(tool([cross, maybe]), { crossing: false, twice: true });
    assert.deepEqual(tool([cross, { kind: 'pick', member: finn }]), {
      crossing: false,
      twice: false,
    });
  });
});

describe('a step on Day One', () => {
  const goalAt = (kind: string) =>
    DAY_ONE_BEATS.findIndex(
      ({ move }) => move.kind === 'do' && move.goal.kind === kind,
    );
  const looks = DAY_ONE_BEATS[goalAt('look')]!;

  it('hears the look in a press, whatever else the press comes to', () => {
    assert.ok(looks.move.kind === 'do' && looks.move.goal.kind === 'look');
    const [row, column] = looks.move.goal.cell;
    const jos = after([press(...first)]).game;
    const from = started({ ...jos, done: goalAt('look'), selected: null });
    const turn = after([press(row, column)], from);
    assert.equal(turn.fact, null);
    assert.ok(turn.game.done! > goalAt('look'));
    assert.equal(turn.game.foundBy, from.history.present);
    // A look told on its own right before changes nothing about it
    const told = after(
      [{ kind: 'look', position: [row, column] }, press(row, column)],
      from,
    );
    assert.deepEqual(told.game, turn.game);
  });

  it('only looks where the beat asks for a look, whoever is picked', () => {
    const jos = after([press(...first)]).game;
    const from = started({ ...jos, done: goalAt('look'), selected: jo });
    for (const at of [first, second] as [Position, Position]) {
      const turn = after([press(...at)], from);
      assert.equal(turn.game.history, from.history);
      assert.deepEqual(turn.fact, {
        kind: 'refused',
        refusal: { reason: 'nobody' },
      });
    }
  });

  it('moves nobody by a tap that looked first', () => {
    const { cell } =
      looks.move.kind === 'do' && looks.move.goal.kind === 'look'
        ? looks.move.goal
        : assert.fail();
    const jos = after([press(...first)]).game;
    const from = started({ ...jos, done: goalAt('look'), selected: jo });
    const turn = after(
      [{ kind: 'look', position: cell }, press(...cell)],
      from,
    );
    assert.equal(turn.game.selected, null);
    assert.equal(turn.game.history, from.history);
  });

  it('lets go of the laptop once it was tried out, and says why it was refused', () => {
    const laptop = id('laptop');
    const thing = DAY_ONE_BEATS.findIndex(({ id }) => id === 'thing');
    const sofa = incident.board.furniture.find(({ type }) => type === 'sofa');
    assert.ok(sofa);
    const from = started({ done: thing, selected: laptop });
    const turn = after([press(...sofa.cells[0]!)], from);
    assert.equal(turn.fact?.kind, 'refused');
    assert.equal(turn.game.done, thing + 1);
    assert.equal(turn.game.selected, null);
  });

  it('ticks Jo’s statement as Jo moves, who stood there before it was on show', () => {
    const sofa = DAY_ONE_BEATS.findIndex(({ id }) => id === 'sofa');
    const dayOne = parseIncident(DAY_ONE_FILE);
    assert.ok(dayOne.ok);
    const rules = { incident: dayOne.incident, ticksOff: true };
    const early = step(started({ done: 1 }), press(3, 3), rules).game;
    assert.equal(early.done, 2);
    assert.deepEqual(ticks({ game: early }), []);
    const moved = step(
      { ...early, done: sofa, selected: jo },
      press(4, 2),
      rules,
    );
    assert.deepEqual(ticks(moved), [0]);
  });

  it('changes nothing after Day One: a figure moved ticks nothing, and a press places', () => {
    const { game } = after([press(...first), tick(about(jo))]);
    assert.deepEqual(ticks({ game }), []);
    const moved = after([{ kind: 'pick', member: jo }, press(...second)], game);
    assert.equal(moved.fact?.kind, 'moved');
    assert.deepEqual(ticks(moved), []);
    assert.equal(moved.game.selected, jo);
    // Refused, whoever is picked stays picked
    const uwe = after([{ kind: 'pick', member: id('it') }], game);
    const sameRow = after([press(first[0], first[1] === 1 ? 2 : 1)], uwe.game);
    assert.equal(sameRow.game.selected, id('it'));
  });

  it('goes on from a beat that only tells something, by its button', () => {
    const at = DAY_ONE_BEATS.findIndex(({ move }) => move.kind === 'next');
    assert.equal(
      after([{ kind: 'next' }], started({ done: at })).game.done,
      at + 1,
    );
    assert.equal(
      after([{ kind: 'look', position: [1, 1] }], started({ done: at })).game
        .done,
      at,
    );
  });

  it('ticks no statement that is not on show yet', () => {
    const none: BoardState = after([], started()).game.history.present;
    const from = started({ done: 0, history: startHistory(none) });
    assert.deepEqual(ticks(after([press(...first)], from)), []);
  });
});

describe('a way through Day One that a bubble invites', () => {
  const dayOne = parseIncident(DAY_ONE_FILE);
  if (!dayOne.ok) throw new Error(dayOne.errors.join('\n'));
  const rules = { incident: dayOne.incident, ticksOff: true };
  const laptop = id('laptop');
  const NEXT: Command = { kind: 'next' };
  const pick = (member: CastId): Command => ({ kind: 'pick', member });
  const put = (member: CastId, ...cell: [number, number]) => [
    pick(member),
    press(...cell),
  ];
  const play = (commands: Command[], from?: Game) =>
    commands.reduce<{ game: Game; fact: Fact | null }>(
      ({ game }, command) => step(game, command, rules),
      { game: from ?? started({ done: 0, selected: null }), fact: null },
    );
  const beat = ({ game }: { game: Game }) => DAY_ONE_BEATS[game.done!]?.id;
  const told = ({ game }: { game: Game }) =>
    toldMistake(game, rules.incident)?.say ?? '';

  const toThing = [NEXT, ...put(jo, 3, 3), ...put(jo, 4, 4)];
  const toUndo = [...toThing, ...put(laptop, 4, 2), ...put(jo, 4, 2)];
  const toBeside = [...toUndo, NEXT, ...put(laptop, 4, 3), NEXT];
  const toX = [...toBeside, press(3, 1), NEXT, NEXT];
  const toWindow: Command[] = [...toX, { kind: 'pickCross' }, press(1, 1)];
  const toLaptop = [...toWindow, ...put(uwe, 1, 3)];

  it('refuses the laptop on the sofa with Jo on it, who can’t be picked now', () => {
    const early = play([
      NEXT,
      ...put(jo, 3, 3),
      ...put(jo, 4, 2),
      ...put(jo, 4, 4),
    ]);
    assert.equal(beat(early), 'thing');
    const tried = play(put(laptop, 4, 2), early.game);
    assert.deepEqual(tried.fact, {
      kind: 'refused',
      refusal: { reason: 'furniture', furniture: 'sofa' },
    });
    // Jo is where the next bubble would send them
    assert.equal(beat(play([NEXT], tried.game)), 'undo');
    const nobody = play([press(4, 2)], { ...early.game, selected: null });
    assert.deepEqual(nobody.fact, {
      kind: 'refused',
      refusal: { reason: 'nobody' },
    });
    assert.equal(nobody.game.selected, null);
  });

  it('says that statements are true to someone who has Jo on the sofa already', () => {
    const early = play([
      NEXT,
      ...put(jo, 3, 3),
      ...put(jo, 4, 2),
      ...put(jo, 4, 4),
      ...put(laptop, 4, 2),
    ]);
    const says = ({ game }: { game: Game }) => beatOf(game)?.say ?? '';
    assert.equal(beat(early), 'sofa');
    assert.match(says(early), /^Every statement is true.*there already/);
    assert.equal(beatOf(early.game)?.move.kind, 'next');
    // Only its button goes on, and a reload changes nothing
    const ticked = play([tick(0)], early.game);
    assert.equal(beat(ticked), 'sofa');
    const back = resume(
      rules.incident,
      early.game.history.present,
      early.game.done,
    );
    assert.equal(says({ game: back }), says(early));
    assert.equal(beat(play([NEXT], back)), 'undo');
    // Off the sofa again, it is the usual step
    const moved = play(put(jo, 3, 3), early.game);
    assert.match(says(moved), /move Jo there/);
    assert.equal(beat(play(put(jo, 4, 2), moved.game)), 'undo');
  });

  it('misses Jo at once when Undo took them off the board', () => {
    const lines = play([...toUndo, UNDO, UNDO, NEXT]);
    assert.equal(beat(lines), 'lines');
    assert.match(told(lines), /^Jo is off the sofa/);
    const back = play([...put(laptop, 4, 3), UNDO], lines.game);
    assert.match(told(back), /^Jo is off the sofa/);
    assert.equal(told(play(put(jo, 4, 2), back.game)), '');
  });

  it('sends Jo back to the sofa at once when Undo took them from it', () => {
    const lines = play([...toUndo, UNDO, NEXT]);
    assert.match(told(lines), /^There is only one sofa/);
    // Taken off the sofa again right before the look
    const beside = play(
      [...put(jo, 4, 2), ...put(laptop, 4, 3), UNDO, NEXT],
      lines.game,
    );
    assert.equal(beat(beside), 'beside');
    assert.match(told(beside), /^There is only one sofa/);
    // Until then a press moves Jo and is no look
    const looked = play([{ kind: 'look', position: [3, 1] }], beside.game);
    assert.equal(beat(looked), 'beside');
    const again = play(put(jo, 4, 2), looked.game);
    assert.deepEqual(boardOf(again).placements.get(jo), [4, 2]);
    assert.equal(told(again), '');
    assert.equal(beat(play([press(3, 1)], again.game)), 'wall');
  });

  it('says its own line first where an earlier bubble let Jo go anywhere', () => {
    const elsewhere = play([
      NEXT,
      ...put(jo, 3, 3),
      ...put(jo, 2, 3),
      ...put(jo, 4, 4),
      ...put(laptop, 4, 2),
    ]);
    assert.equal(beat(elsewhere), 'sofa');
    assert.equal(told(elsewhere), '');
    assert.match(
      told(play(put(jo, 3, 4), elsewhere.game)),
      /^There is only one sofa/,
    );
  });

  it('lets nobody into the place of someone Undo took off the board', () => {
    const uwes = play([...toLaptop, UNDO, press(1, 3)]);
    assert.match(told(uwes), /^Uwe is off the board/);
    assert.equal(boardOf(uwes).placements.has(laptop), false);
    const back = play(put(uwe, 1, 3), uwes.game);
    assert.equal(told(back), '');
    assert.equal(back.game.selected, laptop);

    const laptops = play([...toLaptop, press(2, 4), UNDO, press(2, 4)]);
    assert.match(told(laptops), /^The laptop is off the board/);
    assert.equal(boardOf(laptops).placements.has(finn), false);
    const ready = play(put(laptop, 2, 4), laptops.game);
    assert.equal(ready.game.selected, finn);
  });

  it('can still take a mistake back after a reload', () => {
    const { game } = play([...toThing, ...put(laptop, 2, 4)]);
    assert.match(told({ game }), /^That’s free floor/);
    const loaded = resume(rules.incident, game.history.present, game.done);
    const back = play([UNDO], loaded);
    assert.equal(told(back), '');
    assert.deepEqual(seats(back), [jo]);
  });

  it('puts the X down once it has done what it was for', () => {
    const window = play(toWindow);
    assert.equal(beat(window), 'one-window');
    assert.equal(window.game.crossing, false);
    const pressed = play([press(1, 3)], window.game);
    assert.deepEqual(pressed.fact, {
      kind: 'refused',
      refusal: { reason: 'nobody' },
    });
  });

  it('lets go of the laptop once it was put right, before it is Finn’s turn', () => {
    const wrong = play([...toLaptop, ...put(laptop, 3, 4)]);
    assert.match(told(wrong), /^Not in the IT corner/);
    const right = play(put(laptop, 2, 4), wrong.game);
    assert.equal(beat(right), 'alone');
    assert.equal(right.game.selected, null);
    const pressed = play([press(3, 1)], right.game);
    assert.deepEqual(boardOf(pressed).placements.get(laptop), [2, 4]);
    // Placed at once, it is Finn’s turn without a pick
    assert.equal(play([...toLaptop, press(2, 4)]).game.selected, finn);
  });
});
