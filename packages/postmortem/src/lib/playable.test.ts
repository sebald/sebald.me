import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import inc000 from '../incidents/inc-000.json' with { type: 'json' };
import inc005 from '../incidents/inc-005.json' with { type: 'json' };
import { type Incident, type Severity, parseIncident } from './incident';
import { solveByMarking } from './marking';
import { playability } from './playable';
import { supportsOf, traceBack } from './trace';

/** The worked example of docs/postmortem/puzzle-design.md, on INC-005's floor plan */
const COACH = {
  subject: 'coach',
  type: 'besideFurniture',
  furniture: 'coffeeMachine',
};
const LENI = { subject: 'leni', type: 'onFurniture', furniture: 'sofa' };
const BO = { subject: 'bo', type: 'rowOrColumn', axis: 'column', index: 4 };
const INES = {
  subject: 'ines',
  type: 'besideFurniture',
  furniture: 'meetingTable',
};
const THEO = { subject: 'theo', type: 'besideFurniture', furniture: 'desk' };
const POT = { subject: 'pot', type: 'rowOrColumn', axis: 'column', index: 2 };
const EXAMPLE = [COACH, LENI, BO, INES, THEO, POT];

const example = (
  clues: readonly object[] = EXAMPLE,
  severity: Severity = 'SEV-3',
): Incident => {
  const result = parseIncident({
    ...structuredClone(inc005),
    severity,
    solution: {
      coach: [5, 1],
      leni: [6, 5],
      bo: [1, 4],
      ines: [3, 6],
      theo: [2, 3],
      pot: [4, 2],
    },
    clues: clues.map(clue => ({ text: '.', ...clue })),
  });
  assert.ok(result.ok, result.ok ? '' : result.errors.join('\n'));
  return result.incident;
};

const faultsOf = (clues: readonly object[], severity?: Severity) =>
  playability(example(clues, severity)).faults;

const mentions = (lines: readonly string[], part: string) =>
  assert.ok(
    lines.some(line => line.includes(part)),
    `"${part}" not in ${JSON.stringify(lines)}`,
  );

describe('playability', () => {
  it("passes the guide's worked example as a SEV-3", () => {
    const result = playability(example());
    assert.deepEqual(result.faults, []);
    assert.equal(result.severity, 'SEV-3');
    assert.equal(result.hardest, 'lastCells');
    assert.equal(result.opening, 4);
    assert.ok(result.open.length > 0 && result.open.every(n => n >= 1));
  });

  it('fails when the techniques of the severity do not finish it', () => {
    mentions(faultsOf(EXAMPLE, 'SEV-4'), 'solve: stuck');
    mentions(faultsOf(EXAMPLE, 'SEV-2'), 'rates SEV-3, the file says SEV-2');
  });

  it('fails a statement no placement rests on, though it narrows its person', () => {
    const idle = { subject: 'bo', type: 'notInRoom', room: 'P' };
    const { faults } = playability(example([...EXAMPLE, idle]));
    assert.equal(faults.length, 1);
    mentions(faults, 'clues[6]');
    mentions(faults, 'never used');
  });

  it('notes a statement the solve could do without', () => {
    // It places Bo at once, so the last cells of the back row are not needed
    const extra = { subject: 'bo', type: 'rowOrColumn', axis: 'row', index: 1 };
    const { notes } = playability(example([...EXAMPLE, extra]));
    mentions(notes, 'finishes without it');
  });

  it('fails when most of the cast can be placed from their own statement', () => {
    const rows = Object.entries({ coach: 5, bo: 1, ines: 3, pot: 4 }).map(
      ([subject, index]) => ({
        subject,
        type: 'rowOrColumn',
        axis: 'row',
        index,
      }),
    );
    const faults = faultsOf([...EXAMPLE, ...rows]);
    mentions(faults, 'can be placed from their own statement');
    mentions(faults, 'the first placement rests on 0 marking steps');
  });

  it('counts two statements about one person as one place to start', () => {
    const column = {
      subject: 'ines',
      type: 'rowOrColumn',
      axis: 'column',
      index: 6,
    };
    mentions(faultsOf([BO, INES, column]), 'opening: 1 places');
  });

  it('fails when one statement alone opens the solve', () => {
    mentions(faultsOf([BO, INES]), 'opening: 1 places');
  });

  it('reads the shipped Day One: it needs more than its techniques', () => {
    const result = parseIncident(inc000);
    assert.ok(result.ok);
    mentions(playability(result.incident).faults, 'solve: stuck');
  });
});

describe('what a step rests on', () => {
  it("traces Bo's placement back through the marks it needs", () => {
    const incident = example();
    const { steps } = solveByMarking(incident);
    const supports = supportsOf(incident, steps);
    const first = steps.findIndex(({ marks }) => marks.kind === 'place');
    const trace = traceBack(supports, [first]);
    const names = [...trace.clues].map(i => incident.clues[i]!.subject).sort();
    for (const needed of ['bo', 'ines', 'pot'])
      assert.ok(names.includes(needed as never), names.join());
  });

  it('only ever points back', () => {
    const incident = example();
    const { steps } = solveByMarking(incident);
    supportsOf(incident, steps).forEach((support, i) =>
      support.steps.forEach(step => assert.ok(step < i)),
    );
  });
});
