import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import inc000 from '../incidents/inc-000.json' with { type: 'json' };
import type { Position } from './board';
import { CastIdSchema, type IncidentId, parseIncident } from './incident';
import { act, emptyBoard } from './play';
import {
  type Listed,
  advanceChecklist,
  continueTarget,
  countHint,
  countMiss,
  countRejection,
  hasProgress,
  keepBoard,
  listed,
  nextUp,
  playFor,
  resolveIncident,
  restartIncident,
  skipOnboarding,
  startIncident,
  statusOf,
} from './progress';
import { type Save, emptySave, fromSaved, parseSave } from './save';

const LIST: readonly Listed[] = [
  { id: 'INC-003', severity: 'SEV-3' },
  { id: 'INC-001', severity: 'SEV-4' },
  { id: 'INC-000', severity: 'onboarding' },
  { id: 'INC-009', severity: 'SEV-1' },
  { id: 'INC-002', severity: 'SEV-4' },
];

const resolve = (save: Save, id: IncidentId): Save => {
  const resolution = resolveIncident(save, id);
  assert.ok(resolution, `${id} has no run in play`);
  return resolution.save;
};

const resolved = (save: Save, ...ids: IncidentId[]) =>
  ids.reduce((done, id) => resolve(startIncident(done, id), id), save);

const ids = (list: readonly Listed[]) => list.map(entry => entry.id);

describe('the incident list', () => {
  it('is sorted by severity, easiest first, then by id', () => {
    assert.deepEqual(ids(listed(LIST)), [
      'INC-000',
      'INC-001',
      'INC-002',
      'INC-003',
      'INC-009',
    ]);
  });

  it('opens Day One first, then the yoghurt, then everything', () => {
    const fresh = emptySave();
    assert.equal(statusOf(fresh, 'INC-000'), 'open');
    assert.equal(statusOf(fresh, 'INC-001'), 'locked');
    assert.equal(statusOf(fresh, 'INC-002'), 'locked');

    const onboarded = resolved(fresh, 'INC-000');
    assert.equal(statusOf(onboarded, 'INC-000'), 'resolved');
    assert.equal(statusOf(onboarded, 'INC-001'), 'open');
    assert.equal(statusOf(onboarded, 'INC-002'), 'locked');

    const started = resolved(onboarded, 'INC-001');
    assert.equal(statusOf(started, 'INC-002'), 'open');
    assert.equal(statusOf(started, 'INC-009'), 'open');
  });

  it('opens the yoghurt when Day One is skipped', () => {
    const skipped = skipOnboarding(emptySave());
    assert.equal(statusOf(skipped, 'INC-000'), 'open');
    assert.equal(statusOf(skipped, 'INC-001'), 'open');
    assert.equal(statusOf(skipped, 'INC-002'), 'locked');
  });

  it('marks the easiest open incident not yet resolved as next up', () => {
    assert.equal(nextUp(emptySave(), LIST)?.id, 'INC-000');
    assert.equal(nextUp(skipOnboarding(emptySave()), LIST)?.id, 'INC-001');
    const past = resolved(emptySave(), 'INC-000', 'INC-001', 'INC-002');
    assert.equal(nextUp(past, LIST)?.id, 'INC-003');
    const all = resolved(past, 'INC-003', 'INC-009');
    assert.equal(nextUp(all, LIST), null);
  });

  it('opens every incident of an unlocked set, and starts it', () => {
    assert.equal(statusOf(emptySave(), 'INC-009', true), 'open');
    const save = startIncident(emptySave(), 'INC-009', true);
    assert.equal(save.last, 'INC-009');
  });

  it('keeps everything past the yoghurt locked until it is resolved', () => {
    const save = skipOnboarding(emptySave());
    assert.equal(statusOf(save, 'INC-009'), 'locked');
    assert.equal(startIncident(save, 'INC-009'), save);
  });

  it('never stalls behind one hard incident', () => {
    const save = resolved(emptySave(), 'INC-000', 'INC-001', 'INC-003');
    assert.equal(nextUp(save, LIST)?.id, 'INC-002');
  });
});

describe('Continue', () => {
  it('opens the incident played last while its board is in progress', () => {
    const save = startIncident(
      startIncident(resolved(emptySave(), 'INC-000', 'INC-001'), 'INC-003'),
      'INC-002',
    );
    assert.deepEqual(continueTarget(save, LIST), {
      id: 'INC-002',
      resume: true,
    });
  });

  it('falls back to any board in progress, then to the next up', () => {
    const playing = startIncident(
      resolved(emptySave(), 'INC-000', 'INC-001'),
      'INC-009',
    );
    const lastResolved = resolved(playing, 'INC-002');
    assert.deepEqual(continueTarget(lastResolved, LIST), {
      id: 'INC-009',
      resume: true,
    });
    assert.deepEqual(continueTarget(emptySave(), LIST), {
      id: 'INC-000',
      resume: false,
    });
  });

  it('ignores an incident played last that is no longer in the list', () => {
    const save = {
      ...startIncident(emptySave(), 'INC-000'),
      last: 'INC-077' as const,
    };
    assert.deepEqual(continueTarget(save, LIST), {
      id: 'INC-000',
      resume: true,
    });
  });

  it('has nowhere to go once everything is resolved', () => {
    const all = resolved(
      emptySave(),
      'INC-000',
      'INC-001',
      'INC-002',
      'INC-003',
      'INC-009',
    );
    assert.equal(continueTarget(all, LIST), null);
  });
});

describe('a run', () => {
  const incident = (() => {
    const result = parseIncident(inc000);
    assert.ok(result.ok);
    return result.incident;
  })();
  const [first] = incident.cast;

  it('starts on an empty board with nothing counted', () => {
    const save = startIncident(emptySave(), 'INC-000');
    assert.equal(save.last, 'INC-000');
    const current = save.incidents['INC-000']?.current;
    assert.ok(current);
    const { board, ...counted } = current;
    assert.deepEqual(counted, {
      timeMs: 0,
      hints: 0,
      rejected: 0,
      misses: 0,
      hinted: [],
      missed: [],
    });
    assert.equal(fromSaved(incident, board).placements.size, 0);
  });

  it('keeps the board, the time played and what was counted', () => {
    const board = act(emptyBoard(), {
      kind: 'place',
      member: first!.id,
      position: [2, 3],
    });
    let save = startIncident(emptySave(), 'INC-000');
    save = keepBoard(save, 'INC-000', board);
    save = playFor(save, 'INC-000', 1500);
    save = playFor(save, 'INC-000', 500);
    for (const broken of [Number.NaN, Infinity, -Infinity, -20])
      save = playFor(save, 'INC-000', broken);
    save = countHint(countHint(save, 'INC-000', 'a'), 'INC-000', 'b');
    save = countRejection(save, 'INC-000');
    const current = save.incidents['INC-000']?.current;
    assert.ok(current);
    assert.deepEqual(fromSaved(incident, current.board), board);
    assert.equal(current.timeMs, 2000);
    assert.equal(current.hints, 2);
    assert.equal(current.rejected, 1);
  });

  it('changes nothing for an incident not in play', () => {
    const save = emptySave();
    assert.equal(playFor(save, 'INC-000', 1000), save);
    assert.equal(countHint(save, 'INC-000', 'a'), save);
    assert.equal(keepBoard(save, 'INC-000', emptyBoard()), save);
  });

  it('restarts on an empty board, keeping the time and what was counted', () => {
    const board = act(emptyBoard(), {
      kind: 'place',
      member: first!.id,
      position: [2, 3],
    });
    let save = startIncident(emptySave(), 'INC-000');
    save = countHint(
      playFor(keepBoard(save, 'INC-000', board), 'INC-000', 9),
      'INC-000',
      'a',
    );
    const restarted = restartIncident(save, 'INC-000').incidents['INC-000']
      ?.current;
    assert.ok(restarted);
    assert.equal(fromSaved(incident, restarted.board).placements.size, 0);
    assert.equal(restarted.timeMs, 9);
    assert.equal(restarted.hints, 1);
  });

  it('counts each full board that does not fit once, whatever the order it was made in', () => {
    const on = (...members: readonly (readonly [string, Position])[]) =>
      members.reduce(
        (state, [member, position]) =>
          act(state, {
            kind: 'place',
            member: CastIdSchema.parse(member),
            position,
          }),
        emptyBoard(),
      );
    const id = 'INC-001';
    let save = startIncident(skipOnboarding(emptySave()), id);
    save = countMiss(save, id, on(['jo', [1, 1]], ['it', [2, 2]]));
    save = countMiss(save, id, on(['it', [2, 2]], ['jo', [1, 1]]));
    assert.equal(save.incidents[id]?.current?.misses, 1);
    save = countMiss(
      restartIncident(parseSave(JSON.stringify(save)), id),
      id,
      on(['it', [2, 2]], ['jo', [1, 1]]),
    );
    assert.equal(save.incidents[id]?.current?.misses, 1);
    save = countMiss(save, id, on(['jo', [1, 2]], ['it', [2, 1]]));
    assert.equal(save.incidents[id]?.current?.misses, 2);
    assert.equal(startIncident(save, id).incidents[id]?.current?.misses, 0);
  });

  it('counts none on Day One', () => {
    const save = startIncident(emptySave(), 'INC-000');
    assert.equal(countMiss(save, 'INC-000', emptyBoard()), save);
  });

  it('counts the same hint once, through a restart and the stored save too', () => {
    const once = countHint(
      startIncident(emptySave(), 'INC-000'),
      'INC-000',
      'a',
    );
    const read = parseSave(JSON.stringify(restartIncident(once, 'INC-000')));
    assert.equal(countHint(read, 'INC-000', 'a'), read);
    const twice = countHint(read, 'INC-000', 'b');
    assert.equal(twice.incidents['INC-000']?.current?.hints, 2);
  });

  it('starting again replaces the board in progress', () => {
    let save = startIncident(emptySave(), 'INC-000');
    save = countHint(save, 'INC-000', 'a');
    save = startIncident(save, 'INC-000');
    assert.equal(save.incidents['INC-000']?.current?.hints, 0);
  });
});

describe('resolving', () => {
  const unlocked = resolved(emptySave(), 'INC-000', 'INC-001');

  const run = (
    save: Save,
    id: IncidentId,
    { ms, hints }: { ms: number; hints: number },
  ) => {
    let next = playFor(startIncident(save, id), id, ms);
    for (let i = 0; i < hints; i++) next = countHint(next, id, `${i}`);
    const resolution = resolveIncident(next, id);
    assert.ok(resolution);
    return resolution;
  };

  it('ends the run, keeps it as the best and hands it back', () => {
    const {
      save,
      run: finished,
      best,
    } = run(unlocked, 'INC-002', {
      ms: 5000,
      hints: 1,
    });
    assert.deepEqual(save.incidents['INC-002'], {
      current: null,
      best: { timeMs: 5000, hints: 1, rejected: 0, misses: 0 },
    });
    assert.deepEqual(finished, {
      timeMs: 5000,
      hints: 1,
      rejected: 0,
      misses: 0,
    });
    assert.equal(best, true);
  });

  it('keeps the run with fewer hints, then the faster one, the old one on a tie', () => {
    const best = (save: Save) => save.incidents['INC-002']?.best?.timeMs;
    let save = run(unlocked, 'INC-002', { ms: 5000, hints: 1 }).save;
    save = run(save, 'INC-002', { ms: 9000, hints: 0 }).save;
    assert.equal(best(save), 9000);

    const worse = run(save, 'INC-002', { ms: 1000, hints: 1 });
    assert.equal(worse.best, false);
    assert.equal(worse.run.timeMs, 1000);
    assert.equal(best(worse.save), 9000);
    assert.equal(worse.save.incidents['INC-002']?.current, null);

    const tie = run(worse.save, 'INC-002', { ms: 9000, hints: 0 });
    assert.equal(tie.best, false);

    save = run(tie.save, 'INC-002', { ms: 3000, hints: 0 }).save;
    assert.equal(best(save), 3000);
  });

  it('goes by time alone where hints are free', () => {
    let save = run(emptySave(), 'INC-000', { ms: 5000, hints: 0 }).save;
    save = run(save, 'INC-000', { ms: 2000, hints: 3 }).save;
    assert.equal(save.incidents['INC-000']?.best?.timeMs, 2000);
  });

  it('keeps the best run through a restart', () => {
    const save = run(unlocked, 'INC-002', { ms: 5000, hints: 1 }).save;
    const restarted = restartIncident(save, 'INC-002');
    assert.equal(restarted.incidents['INC-002']?.best?.timeMs, 5000);
    assert.equal(restarted.incidents['INC-002']?.current?.timeMs, 0);
  });

  it('has nothing to resolve without a run in play', () => {
    assert.equal(resolveIncident(emptySave(), 'INC-000'), null);
  });
});

describe('Day One', () => {
  it('remembers how far its checklist got, and starts it over on a fresh board', () => {
    let save = startIncident(emptySave(), 'INC-000');
    save = advanceChecklist(save, 7);
    assert.equal(advanceChecklist(save, 3), save);
    assert.equal(save.onboarding.checklist, 7);
    assert.equal(startIncident(save, 'INC-000').onboarding.checklist, 0);
  });

  it('counts as progress once begun', () => {
    assert.equal(hasProgress(emptySave()), false);
    assert.equal(hasProgress(startIncident(emptySave(), 'INC-000')), true);
    assert.equal(hasProgress(skipOnboarding(emptySave())), true);
  });
});

describe('restarting Day One', () => {
  it('starts its checklist over with the board', () => {
    const save = advanceChecklist(startIncident(emptySave(), 'INC-000'), 10);
    const restarted = restartIncident(save, 'INC-000');
    assert.equal(restarted.onboarding.checklist, 0);
  });

  it('leaves the checklist alone when another incident restarts', () => {
    const save = startIncident(resolved(emptySave(), 'INC-000'), 'INC-001');
    const done = advanceChecklist(save, 12);
    assert.equal(restartIncident(done, 'INC-001').onboarding.checklist, 12);
  });
});

describe('skipping Day One', () => {
  it('after resolving it changes only the flag', () => {
    const done = resolved(emptySave(), 'INC-000');
    const skipped = skipOnboarding(done);
    assert.deepEqual(skipped, {
      ...done,
      onboarding: { ...done.onboarding, skipped: true },
    });
  });

  it('is remembered, drops its board, and Continue moves on to the yoghurt', () => {
    const save = skipOnboarding(startIncident(emptySave(), 'INC-000'));
    assert.equal(save.onboarding.skipped, true);
    assert.equal(save.incidents['INC-000']?.current, null);
    assert.deepEqual(continueTarget(save, LIST), {
      id: 'INC-001',
      resume: false,
    });
  });
});
