import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { INCIDENT_FILES } from '../incidents';
import { DRAFT_FILES } from '../incidents/drafts';
import type { Position } from './board';
import { type CharacterId, NAMES, OBJECTS, PEOPLE } from './cast';
import { type Step, hint, stepAction } from './engine';
import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { type CastId, type Incident, parseIncident } from './incident';
import { type BoardState, act, emptyBoard } from './play';
import { samePosition } from './rules';
import { type ShownHint, shownHintKey, showHint } from './shown-hint';

const read = (file: unknown): Incident => {
  const result = parseIncident(file);
  assert.ok(result.ok);
  return result.incident;
};

const dayOne = read(inc000);
const drafts = DRAFT_FILES.map(read);
const shipped = INCIDENT_FILES.map(read);

const show = (incident: Incident, board: BoardState) =>
  showHint(incident, board, hint({ incident, board }));

const holds = (cells: readonly Position[], cell: Position) =>
  cells.some(other => samePosition(other, cell));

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
    board = act(board, view.action!.make);
  }
};

const played = drafts.flatMap(turnsOf);
const all = [...played, ...shipped.flatMap(turnsOf)];

/** What the ghost shows one after the other */
const picturesOf = (view: ShownHint) =>
  view.next ? [view, view.next] : [view];

const because = (kind: string) =>
  played.filter(({ step }) => step.because?.kind === kind);

describe('showHint, on every step of every incident', () => {
  it('says at most two short sentences, and leaves the pointing to the ghost', () => {
    for (const { incident, view } of all) {
      const text = picturesOf(view)
        .map(picture => picture.text)
        .join(' ');
      assert.ok(text.split(/[.!?](?:\s|$)/).length - 1 <= 2, text);
      assert.ok(text.length <= 130, `${text.length}: ${text}`);
      assert.match(text, /^[A-Z].*\.$/);
      assert.doesNotMatch(text, /undefined|\s\s/);
      const lines = [...incident.board.rowNames, ...incident.board.columnNames];
      for (const line of lines) assert.ok(!text.includes(line), text);
    }
  });

  it('offers the step under a label that says what it does', () => {
    for (const { step, view } of all) {
      assert.deepEqual(view.action!.make, stepAction(step));
      const label = {
        place: /^Place /,
        exclude: /^Add the X$/,
        narrow: /^Mark /,
      }[step.deduction.kind];
      assert.match(view.action!.label, label);
    }
  });

  it('keeps every label short enough for a phone, whoever it is about', () => {
    const labelsOf = (character: CharacterId, name: string) => {
      const [first, ...others] = dayOne.cast;
      const member = first!.id;
      const incident = {
        ...dayOne,
        cast: [{ ...first!, character, name }, ...others],
      };
      const cells: Position[] = [[2, 2]];
      const deductions: Step['deduction'][] = [
        { kind: 'place', member, position: [2, 2] },
        { kind: 'narrow', member, cells },
      ];
      return deductions.map(
        deduction =>
          showHint(incident, emptyBoard(), {
            kind: 'step',
            step: {
              technique: 'oneCell',
              clue: null,
              cells,
              deduction,
              because: {
                kind: 'person',
                member,
                clues: [],
                culpritRule: false,
                cells,
              },
            },
          }).action!.label,
      );
    };
    for (const id of [...PEOPLE, ...OBJECTS])
      for (const label of labelsOf(id, NAMES[id]))
        assert.ok(label.length <= 17, label);
    assert.deepEqual(labelsOf('yoghurt', 'Nadia’s yoghurt'), [
      'Place the yoghurt',
      'Mark the yoghurt',
    ]);
    assert.deepEqual(labelsOf('pm-piet', 'Piet'), [
      'Place Piet',
      'Mark Piet’s cells',
    ]);
    assert.deepEqual(labelsOf('pm-nadia', 'Nadia'), [
      'Place Nadia',
      'Mark Nadia',
    ]);
  });

  it('never rules out where someone was, nor draws a cell already crossed', () => {
    for (const { incident, view, before } of all) {
      const out = view.next ? view.next.out : view.out;
      if (!out) continue;
      const { member, cells } = out;
      assert.ok(cells.length > 0);
      for (const cell of cells) assert.ok(!holds(before.crossed, cell));
      const those = member ? [member] : incident.cast.map(({ id }) => id);
      for (const id of those)
        assert.ok(!holds(cells, incident.solution.get(id)!));
    }
  });

  it('shows figures only where they could be, the right cell among them', () => {
    for (const { incident, step, view } of played) {
      if (step.because?.kind === 'whatIf') continue;
      for (const { member, cells, assumed } of view.could) {
        assert.equal(assumed, undefined);
        assert.ok(holds(cells, incident.solution.get(member)!));
      }
    }
  });

  it('shows the cells its marks leave someone', () => {
    for (const { step, view } of all) {
      const { deduction } = step;
      if (deduction.kind !== 'narrow' || step.because?.kind === 'whatIf')
        continue;
      if (step.because?.kind === 'group') continue;
      assert.deepEqual(view.could, [
        { member: deduction.member, cells: deduction.cells },
      ]);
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
      assert.ok(step.because?.kind === 'person');
      assert.deepEqual(view.could, [
        { member: step.because.member, cells: step.because.cells },
      ]);
      assert.match(view.text, /nobody else fits/);
    }
  });

  it('lights every statement it uses, and says so from three on', () => {
    for (const { step, view } of because('person')) {
      assert.ok(step.because?.kind === 'person');
      assert.deepEqual(view.clues, step.because.clues);
      if (view.clues.length >= 3 && !step.because.culpritRule)
        assert.match(view.text, /^Together these statements leave /);
    }
  });

  it('has a sentence for several statements at once', () => {
    const told = (deduction: Step['deduction'], cells: readonly Position[]) =>
      showHint(dayOne, emptyBoard(), {
        kind: 'step',
        step: {
          technique: 'lineLock',
          clue: 0,
          cells,
          deduction,
          because: {
            kind: 'person',
            member: 'it' as CastId,
            clues: [0, 1, 2],
            culpritRule: false,
            cells,
          },
        },
      }).text;
    const member = 'it' as CastId;
    assert.equal(
      told({ kind: 'place', member, position: [2, 2] }, [[2, 2]]),
      'Together these statements leave Uwe only this chair.',
    );
    const out = { kind: 'exclude', member: null, cells: [[2, 4]] } as const;
    assert.equal(
      told(out, [
        [2, 2],
        [2, 3],
      ]),
      'Together these statements leave Uwe only these two chairs. So nobody else fits in this row.',
    );
  });

  it('shows two unplaced people as figures of one and lit cells of the other', () => {
    const pairs = because('pair');
    assert.ok(pairs.length > 0);
    for (const { step, view } of pairs) {
      assert.ok(step.because?.kind === 'pair');
      const { member, partner } = step.because;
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
      assert.ok(step.because?.kind === 'group');
      assert.deepEqual(
        view.could.map(({ member }) => member),
        step.because.members,
      );
      for (const { cells } of view.could)
        for (const cell of cells) assert.ok(holds(step.because.cells, cell));
    }
  });

  it('plays a “what if” out in two pictures: first who is assumed, then what goes wrong', () => {
    const guesses = because('whatIf');
    assert.ok(guesses.length > 0);
    for (const { step, view } of guesses) {
      assert.ok(step.because?.kind === 'whatIf');
      const { member, cell, stuck } = step.because;
      const assumed = { member, cells: [cell], assumed: true };
      assert.match(view.text, /^Say .* stood here\.$/);
      assert.deepEqual(view.could, [assumed]);
      assert.deepEqual(view.lit, [cell]);
      assert.deepEqual(view.clues, []);
      assert.equal(view.out, null);

      const { next } = view;
      assert.ok(next);
      assert.deepEqual(next.could[0], assumed);
      assert.ok(next.could.slice(1).every(figure => !figure.assumed));
      assert.deepEqual(next.out, { member, cells: [cell] });
      assert.match(
        next.text,
        stuck.kind === 'person' && stuck.culpritRule
          ? /^Only one suspect was alone with .*, so /
          : /^Then /,
      );
      assert.ok(next.lit.length > next.could.length, 'lights what goes wrong');
    }
  });

  it('has a second picture for a “what if” only', () => {
    for (const { step, view } of all)
      assert.equal(view.next !== null, step.because?.kind === 'whatIf');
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
    const incident = drafts.find(({ clues }) =>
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
    const incident = drafts.find(({ clues }) =>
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
    for (const incident of [...drafts, ...shipped]) {
      // A statement about two people can narrow the same one again: that is one hint
      const keys = turnsOf(incident)
        .filter(({ step }) => step.because?.kind !== 'pair')
        .map(({ before, view }) => shownHintKey(before, view));
      assert.equal(new Set(keys).size, keys.length, incident.id);
    }
  });

  it('is the same once the player added some of the X themselves', () => {
    let checked = 0;
    for (const { incident, step, view, before } of played) {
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

  it('is another one once a “what if” goes wrong in another way', () => {
    const { before, view } = because('whatIf')[0]!;
    const next = {
      ...view.next!,
      text: 'Then someone would have no cell left.',
    };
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
