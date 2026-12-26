import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { INCIDENT_FILES } from '../incidents';
import { DRAFT_FILES } from '../incidents/drafts';
import { FURNITURE, type Position } from './board';
import { isPerson } from './cast';
import { type Step, hint, stepAction } from './engine';
import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import oneFits from './fixtures/one-fits.json' with { type: 'json' };
import oneFitsLater from './fixtures/only-one-fits-later.json' with { type: 'json' };
import { type CastId, type Incident, parseIncident } from './incident';
import { type BoardState, act, emptyBoard } from './play';
import { clueStatus, furnitureAt, refusingAt, samePosition } from './rules';
import {
  type Picture,
  type ShownHint,
  isWhatIf,
  shownHintKey,
  showHint,
} from './shown-hint';

const read = (file: unknown): Incident => {
  const result = parseIncident(file);
  assert.ok(result.ok);
  return result.incident;
};

const dayOne = read(inc000);
const alone = read(oneFits);
/** Who was with the target is a fact on the way here, which no shipped incident has */
const onTheWay = read(oneFitsLater);
const incidents = [...INCIDENT_FILES, ...DRAFT_FILES].map(read);

const show = (incident: Incident, board: BoardState) =>
  showHint(incident, board, hint({ incident, board }));

const holds = (cells: readonly Position[], cell: Position) =>
  cells.some(other => samePosition(other, cell));

const canStand = (incident: Incident, id: CastId, at: Position) =>
  refusingAt(incident, id, at) === null;

const nounAt = (incident: Incident, at: Position) => {
  const furniture = furnitureAt(incident.board, at);
  return furniture ? FURNITURE[furniture.type].name : 'cell';
};

const placing = (placements: Record<string, Position>): BoardState => ({
  ...emptyBoard(),
  placements: new Map(
    Object.entries(placements).map(([id, at]) => [id as CastId, at]),
  ),
});

interface Turn {
  incident: Incident;
  step: Step;
  view: ShownHint;
  before: BoardState;
}

/** Every hint from an empty board to a solved one, doing what each says */
const turnsOf = (incident: Incident): Turn[] => {
  const turns: Turn[] = [];
  let board = emptyBoard();
  for (;;) {
    const found = hint({ incident, board });
    if (found.kind !== 'step') return turns;
    const view = showHint(incident, board, found);
    turns.push({ incident, step: found.step, view, before: board });
    board = act(board, stepAction(found.step));
  }
};

const all = [alone, onTheWay, ...incidents].flatMap(turnsOf);

/** What the ghost shows one after the other */
const picturesOf = (view: ShownHint): readonly Picture[] => [
  view,
  ...view.next,
];

/** The picture of the step itself, after those of its facts */
const last = (view: ShownHint) => picturesOf(view).at(-1)!;

/** Steps for this reason; one that follows from a single fact can be told by the fact alone */
const because = (kind: string) =>
  all.filter(
    ({ step, view }) =>
      step.because.kind === kind &&
      (view.next.length > 0 || step.facts.length === 0),
  );

const withFact = (kind: string) =>
  all.filter(
    ({ step }) =>
      step.facts.length === 1 && step.facts[0]!.because.kind === kind,
  );

describe('showHint, on every step of every incident', () => {
  it('says at most two short sentences, and leaves the pointing to the ghost', () => {
    for (const { incident, view } of all) {
      const lines = [...incident.board.rowNames, ...incident.board.columnNames];
      for (const { text, asks } of picturesOf(view)) {
        assert.ok(text.split(/[.!?](?:\s|$)/).length - 1 <= 2, text);
        assert.ok(text.length <= 130, `${text.length}: ${text}`);
        assert.match(text, asks ? /^[A-Z].*\?$/ : /^[A-Z].*\.$/);
        assert.doesNotMatch(text, /undefined|\s\s/);
        for (const line of lines) assert.ok(!text.includes(line), text);
      }
    }
  });

  it('can make its step when asked', () => {
    for (const { step, view } of all)
      assert.deepEqual(view.action, stepAction(step));
  });

  it('points at a cell for someone only when it is the last one, and says who is missing', () => {
    let where = 0;
    for (const { incident, step, view } of all) {
      if (step.deduction.kind !== 'place') continue;
      const { member, position } = step.deduction;
      const { could, text } = last(view);
      assert.deepEqual(could, [{ member, cells: [position] }]);
      const name = incident.cast.find(({ id }) => id === member)!.name;
      if (/still (missing|needs)/.test(text))
        assert.equal(
          / is still missing\./.test(text),
          isPerson(incident.cast.find(({ id }) => id === member)!.character),
        );
      if (step.facts.length === 0)
        assert.match(
          text,
          new RegExp(
            `${name} (is still missing|still needs a place)\\.|So ${name} (fits only on|was in here)`,
            'i',
          ),
        );
      if (/only free cell/.test(text)) where++;
    }
    assert.ok(where > 0);
  });

  it('never rules out where someone was, nor draws a cell already crossed', () => {
    for (const { incident, view, before } of all) {
      for (const { out } of picturesOf(view)) {
        if (!out) continue;
        const { member, cells } = out;
        assert.ok(cells.length > 0);
        for (const cell of cells) assert.ok(!holds(before.crossed, cell));
        const those = member ? [member] : incident.cast.map(({ id }) => id);
        for (const id of those)
          assert.ok(!holds(cells, incident.solution.get(id)!));
      }
    }
  });

  it('shows figures only where they could be, the right cell among them', () => {
    for (const { incident, view } of all)
      for (const { could } of picturesOf(view)) {
        // In a “what if” someone stands where they were not
        if (could.some(({ assumed }) => assumed)) continue;
        for (const { member, cells } of could)
          assert.ok(holds(cells, incident.solution.get(member)!));
      }
  });

  it('calls a cell the only free one only where no other of its kind is', () => {
    let next = 0;
    for (const { incident, step, view, before } of all) {
      const [, noun, where] =
        /only free (cell|.+?)( (?:in|beside|by|on) .+)?\.$/.exec(view.text) ??
        [];
      if (!noun || step.deduction.kind !== 'place') continue;
      const { member, position } = step.deduction;
      const own = incident.clues.filter(
        c => c.subject === member && c.type !== 'roomCount',
      );
      const clue =
        own.find(({ text }) => where && text.includes(where.trim())) ?? own[0];
      const placed = [...before.placements.values()];
      const free = incident.board.cells
        .flat()
        .map(cell => cell.position)
        .filter(
          at =>
            !holds(before.crossed, at) &&
            !placed.some(by => by[0] === at[0] || by[1] === at[1]) &&
            incident.cast.some(({ id }) => canStand(incident, id, at)),
        );
      const fits = (at: Position) => {
        if (!where || !clue) return true;
        if (clue.type !== 'relativePosition' || !/just/.test(where))
          return (
            clueStatus(incident, clue, new Map([[member, at]])) !== 'broken'
          );
        next++;
        const other = incident.solution.get(clue.other)!;
        const axis = /row/.test(where) ? 0 : 1;
        const by = /above|left/.test(where) ? -1 : 1;
        return at[axis] === other[axis] + by;
      };
      const named = (at: Position) =>
        noun === 'cell' || nounAt(incident, at) === noun;
      assert.deepEqual(
        free.filter(at => fits(at) && named(at)),
        [position],
        `${incident.id}: ${view.text}`,
      );
    }
    assert.ok(next > 0);
  });

  it('draws nobody twice, and no two people on one cell of a “what if”', () => {
    for (const { incident, view } of all)
      for (const picture of picturesOf(view)) {
        const members = picture.could.map(({ member }) => member);
        assert.equal(new Set(members).size, members.length, incident.id);
        if (!isWhatIf(picture)) continue;
        const cells = picture.could.flatMap(figure => figure.cells).map(String);
        assert.equal(new Set(cells).size, cells.length, incident.id);
      }
  });

  it('keeps everything it draws lit', () => {
    for (const { view } of all) {
      for (const cell of view.amiss) assert.ok(holds(view.lit, cell));
      for (const { could, out, lit } of picturesOf(view)) {
        const drawn = [
          ...could.flatMap(({ cells }) => cells),
          ...(out?.cells ?? []),
        ];
        for (const cell of drawn) assert.ok(holds(lit, cell));
        assert.equal(new Set(lit.map(String)).size, lit.length);
      }
    }
  });
});

describe('showHint, by the reason', () => {
  it('shows one person’s cells, and what they rule out', () => {
    const locks = because('person').filter(
      ({ step }) => step.deduction.kind === 'exclude',
    );
    assert.ok(locks.length > 0);
    for (const { step, view } of locks) {
      assert.ok(step.because.kind === 'person');
      assert.deepEqual(last(view).could, [
        { member: step.because.member, cells: step.because.cells },
      ]);
      assert.match(last(view).text, /stays empty|nobody else fits/);
    }
  });

  it('lights every statement it uses, and says so from three on', () => {
    for (const { step, view } of because('person')) {
      assert.ok(step.because.kind === 'person');
      assert.deepEqual(last(view).clues, step.because.clues);
      if (last(view).clues.length >= 3 && !step.because.culpritRule)
        assert.match(last(view).text, /Together these statements leave |^So /);
    }
  });

  it('has a sentence for several statements at once', () => {
    const told = (deduction: Step['deduction'], cells: readonly Position[]) =>
      showHint(dayOne, emptyBoard(), {
        kind: 'step',
        step: {
          deduction,
          because: {
            kind: 'person',
            member: 'it' as CastId,
            clues: [0, 1, 2],
            culpritRule: false,
            cells,
          },
          facts: [],
        },
      }).text;
    const member = 'it' as CastId;
    assert.equal(
      told({ kind: 'place', member, position: [2, 2] }, [[2, 2]]),
      'Uwe is still missing. Together these statements leave only this chair.',
    );
    const out = { kind: 'exclude', member: null, cells: [[2, 4]] } as const;
    assert.equal(
      told(out, [
        [2, 2],
        [2, 3],
      ]),
      'Together these statements leave Uwe only these two chairs. So the rest of this row stays empty.',
    );
  });

  it('shows two unplaced people as figures of one and lit cells of the other', () => {
    const pairs = withFact('pair');
    assert.ok(pairs.length > 0);
    for (const { step, view } of pairs) {
      const reason = step.facts[0]!.because;
      assert.ok(reason.kind === 'pair');
      const { member, partner } = reason;
      assert.deepEqual(
        view.could.map(figure => figure.member),
        [member],
      );
      for (const cell of partner.cells) assert.ok(holds(view.lit, cell));
      assert.equal(view.out!.member, member);
    }
  });

  it('shows everyone of a group on their own cells', () => {
    for (const { step, view } of because('group')) {
      assert.ok(step.because.kind === 'group');
      const { could } = last(view);
      assert.deepEqual(
        could.map(({ member }) => member),
        step.because.members,
      );
      for (const { cells } of could)
        for (const cell of cells) assert.ok(holds(step.because.cells, cell));
    }
  });

  it('shows a “what if” in one picture: who is assumed, and what goes wrong', () => {
    const guesses = withFact('whatIf');
    assert.ok(guesses.length > 0);
    for (const { step, view } of guesses) {
      const reason = step.facts[0]!.because;
      assert.ok(reason.kind === 'whatIf');
      const { member, cell, stuck } = reason;
      assert.deepEqual(view.could[0], { member, cells: [cell], assumed: true });
      assert.ok(view.could.slice(1).every(figure => !figure.assumed));
      assert.deepEqual(view.out, { member, cells: [cell] });
      assert.match(
        view.text,
        /If .* were here, .* (no cell left|could stand in this \w+), so .* wasn’t\.$/,
      );
      assert.equal(
        view.text.startsWith('The culprit was alone with '),
        stuck.kind === 'person' && stuck.culpritRule,
      );
      assert.ok(view.lit.length > view.could.length, 'lights what goes wrong');
    }
  });

  it('asks who was with the target before it names them', () => {
    const asked = all.filter(({ step }) =>
      [step, ...step.facts].some(({ because }) => because.kind === 'company'),
    );
    const isFact = ({ step }: Turn) => step.because.kind !== 'company';
    assert.ok(asked.some(isFact) && !asked.every(isFact));
    for (const { incident, step, view } of asked) {
      const { because } = [step, ...step.facts].find(
        ({ because }) => because.kind === 'company',
      )!;
      assert.ok(because.kind === 'company');
      const { member, room } = because;
      const name = incident.cast.find(({ id }) => id === member)!.name;
      const pictures = picturesOf(view);
      const question = pictures.findIndex(({ asks }) => asks);
      const { text, could, out, lit } = pictures[question]!;
      assert.match(text, /^Someone was alone with .+\. Who still fits in /);
      assert.deepEqual([could, out], [[], null]);
      assert.deepEqual(
        lit,
        incident.board.rooms.find(({ id }) => id === room)!.cells,
      );
      assert.ok(!text.includes(name), text);
      for (const picture of pictures.slice(0, question))
        assert.doesNotMatch(picture.text, /alone with/);
      assert.ok(
        pictures[question + 1]!.text.includes(
          `only ${name} still fits in this room. So `,
        ),
      );
    }
  });

  it('asks nothing else', () => {
    for (const { step, view } of all)
      if (
        ![step, ...step.facts].some(({ because }) => because.kind === 'company')
      )
        assert.ok(picturesOf(view).every(({ asks }) => !asks));
  });

  it('has a second picture only after a fact, unless the fact says it all', () => {
    let alone = 0;
    for (const { step, view } of all) {
      const facts = step.facts.length;
      const told = picturesOf(view).filter(({ asks }) => !asks);
      if (facts === 0) assert.equal(told.length, 1);
      else if (told.length === 1) {
        assert.match(view.text, /fits only on this |is the only free /);
        alone++;
      }
    }
    assert.ok(alone > 0);
  });
});

describe('showHint, on a wrong board', () => {
  it('names the statement without its joke, and frames who it is about', () => {
    const view = show(dayOne, placing({ jo: [3, 1] }));
    assert.equal(
      view.text,
      'This doesn’t fit yet. Jo was sitting on the sofa.',
    );
    assert.deepEqual(view.amiss, [[3, 1]]);
    assert.ok(holds(view.lit, [4, 1]));
    assert.equal(view.action, null);
    assert.equal(view.out, null);
  });

  it('frames both people of a statement about two', () => {
    const incident = incidents.find(({ clues }) =>
      clues.some(clue => clue.type === 'relativePosition'),
    )!;
    const clue = incident.clues.find(c => c.type === 'relativePosition')!;
    assert.ok('other' in clue);
    const { solution } = incident;
    // The subject where the other one was, and the other way round
    const board = placing({
      [clue.subject]: solution.get(clue.other)!,
      [clue.other]: solution.get(clue.subject)!,
    });
    const view = showHint(incident, board, {
      kind: 'wrong',
      clue: incident.clues.indexOf(clue),
    });
    assert.equal(view.amiss.length, 2);
  });

  it('frames whoever else is in a room someone had to themselves', () => {
    const incident = incidents.find(({ clues }) =>
      clues.some(clue => clue.type === 'alone' && clue.room !== null),
    )!;
    const clue = incident.clues.find(c => c.type === 'alone' && c.room)!;
    assert.ok(clue.type === 'alone');
    const inside = incident.board.rooms.find(({ id }) => id === clue.room)!;
    const [first, second] = inside.cells;
    const other = incident.cast.find(({ id }) => id !== clue.subject)!.id;
    const view = showHint(
      incident,
      placing({ [clue.subject]: first!, [other]: second! }),
      { kind: 'wrong', clue: incident.clues.indexOf(clue) },
    );
    assert.deepEqual(view.amiss, [first, second]);
    // The intruder counts too while the other one is somewhere else, or nowhere
    const intruded = showHint(incident, placing({ [other]: second! }), {
      kind: 'wrong',
      clue: incident.clues.indexOf(clue),
    });
    assert.deepEqual(intruded.amiss, [second]);
  });

  it('points at a room without saying who or which X is wrong', () => {
    const misplaced = show(dayOne, placing({ intern: [4, 3] }));
    assert.match(misplaced.text, /^Someone in this room/);
    const crossed = show(dayOne, { ...emptyBoard(), crossed: [[4, 1]] });
    assert.match(crossed.text, /^An X in this room is wrong/);
    for (const view of [misplaced, crossed]) {
      assert.deepEqual(view.amiss, []);
      assert.equal(view.action, null);
      assert.ok(view.lit.length > 0);
    }
  });
});

describe('shownHintKey', () => {
  it('tells apart steps that read the same but are about other cells', () => {
    for (const incident of incidents) {
      const keys = turnsOf(incident).map(({ before, view }) =>
        shownHintKey(before, view),
      );
      assert.equal(new Set(keys).size, keys.length, incident.id);
    }
  });

  it('is the same once the player added some of the X themselves', () => {
    let checked = 0;
    for (const { incident, step, view, before } of all) {
      if (step.deduction.kind !== 'exclude') continue;
      const [first, ...rest] = step.deduction.cells;
      if (rest.length === 0) continue;
      const board = { ...before, crossed: [...before.crossed, first!] };
      const again = hint({ incident, board });
      // The X can bring a simpler step first: that one is new
      if (again.kind !== 'step') continue;
      if (JSON.stringify(again.step.because) !== JSON.stringify(step.because))
        continue;
      assert.equal(
        shownHintKey(board, showHint(incident, board, again)),
        shownHintKey(before, view),
      );
      checked++;
    }
    assert.ok(checked > 0);
  });

  it('is another one once its second picture says something else', () => {
    const { before, view } = all.find(turn => turn.view.next.length > 0)!;
    const next = [{ ...view.next[0]!, text: 'Something else.' }];
    assert.notEqual(
      shownHintKey(before, { ...view, next }),
      shownHintKey(before, view),
    );
  });

  it('is another one once someone moved', () => {
    const keyAt = (at: Position) => {
      const board = placing({ jo: at });
      return shownHintKey(board, show(dayOne, board));
    };
    assert.notEqual(keyAt([3, 1]), keyAt([3, 2]));
  });
});
