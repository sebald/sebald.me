import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { type Incident, parseIncident } from './incident';
import { act, emptyBoard } from './play';
import {
  MIGRATIONS,
  SAVE_VERSION,
  type Save,
  emptySave,
  fromSaved,
  loadSave,
  parseSave,
  toSaved,
  writeSave,
} from './save';

const incident = (): Incident => {
  const result = parseIncident(inc000);
  assert.ok(result.ok);
  return result.incident;
};

const memory = () => {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  };
};

describe('the save', () => {
  it('reads back what it wrote', () => {
    const storage = memory();
    const save: Save = {
      ...emptySave(),
      onboarding: { skipped: false, beats: 4 },
      incidents: {
        'INC-000': {
          current: null,
          best: { timeMs: 61_000, hints: 1, rejected: 0, misses: 0 },
        },
      },
    };
    writeSave(save, storage);
    assert.deepEqual(loadSave(storage), save);
  });

  it('reads a save from before full boards were counted as none', () => {
    const run = { timeMs: 9, hints: 1, rejected: 2 };
    const board = { placements: {}, crossed: [], marks: {}, ticked: [] };
    const old = {
      ...emptySave(),
      incidents: { 'INC-001': { current: { ...run, board }, best: run } },
    };
    const { current, best } = parseSave(JSON.stringify(old)).incidents[
      'INC-001'
    ]!;
    assert.deepEqual(best, { ...run, misses: 0 });
    assert.equal(current?.misses, 0);
    assert.deepEqual(current?.missed, []);
  });

  it('starts fresh from nothing, broken JSON or a save it cannot read', () => {
    assert.deepEqual(parseSave(null), emptySave());
    assert.deepEqual(parseSave('{'), emptySave());
    assert.deepEqual(
      parseSave(JSON.stringify({ version: SAVE_VERSION, incidents: 3 })),
      emptySave(),
    );
    assert.deepEqual(
      parseSave(JSON.stringify({ version: SAVE_VERSION + 1 })),
      emptySave(),
    );
  });

  it('reads a save written before it knew the incident played last', () => {
    const { last: _last, ...before } = emptySave();
    assert.deepEqual(parseSave(JSON.stringify(before)), emptySave());
  });

  it('starts a half done Day One over from before its new board, and keeps its best run', () => {
    const run = { timeMs: 9, hints: 1, rejected: 2, misses: 0 };
    const current = { ...run, board: toSaved(emptyBoard()) };
    const save = parseSave(
      JSON.stringify({
        version: 1,
        onboarding: { skipped: false, checklist: 7 },
        incidents: {
          'INC-000': { current, best: run },
          'INC-001': { current, best: null },
        },
        last: 'INC-000',
      }),
    );
    assert.deepEqual(save.onboarding, { skipped: false, beats: 0 });
    assert.deepEqual(save.incidents['INC-000'], { current: null, best: run });
    assert.equal(save.last, 'INC-000');
  });

  it('reads a save from before the ghost had lines as none said', () => {
    const { said: _, ...before } = emptySave();
    assert.deepEqual(parseSave(JSON.stringify(before)), emptySave());
  });

  it('keeps Day One, and nothing on a board that is another case now', () => {
    const run = { timeMs: 9, hints: 1, rejected: 2, misses: 0 };
    const current = { ...run, board: toSaved(emptyBoard()) };
    const written = (last: string) =>
      JSON.stringify({
        version: 2,
        onboarding: { skipped: true, beats: 4 },
        incidents: {
          'INC-000': { current, best: run },
          'INC-001': { current: null, best: run },
          'INC-004': { current, best: null },
        },
        last,
      });
    const save = parseSave(written('INC-004'));
    assert.deepEqual(save.onboarding, { skipped: true, beats: 4 });
    assert.deepEqual(Object.keys(save.incidents), ['INC-000']);
    assert.deepEqual(save.incidents['INC-000']?.best, run);
    assert.equal(save.incidents['INC-000']?.current?.timeMs, 9);
    assert.equal(save.last, null);
    assert.equal(parseSave(written('INC-000')).last, 'INC-000');
  });

  it('has a migration for every older version', () => {
    for (let version = 1; version < SAVE_VERSION; version++)
      assert.ok(MIGRATIONS[version], `no migration from version ${version}`);
  });

  it('keeps a board through the save, minus what no longer fits the incident', () => {
    const it = incident();
    const [first, , third] = it.cast;
    const board = [
      { kind: 'place', member: first!.id, position: [2, 3] },
      { kind: 'cross', position: [3, 3] },
      { kind: 'mark', member: third!.id, position: [4, 1] },
      { kind: 'tick', clue: 1 },
    ] as const;
    const state = board.reduce(act, emptyBoard());
    const saved = JSON.parse(JSON.stringify(toSaved(state)));
    assert.deepEqual(fromSaved(it, saved), state);

    const stale = {
      ...saved,
      placements: { ...saved.placements, gone: [1, 1], intern: [9, 9] },
      ticked: [1, 7],
    };
    const kept = fromSaved(it, stale);
    assert.deepEqual([...kept.placements.keys()], [first!.id]);
    assert.deepEqual([...kept.ticked], [1]);
  });

  it('drops what the board no longer allows and keeps the rest', () => {
    const it = incident();
    const kept = fromSaved(it, {
      placements: {
        it: [2, 3],
        intern: [2, 1],
        jo: [1, 1],
        laptop: [3, 4],
      } as never,
      crossed: [
        [1, 1],
        [3, 3],
      ],
      marks: {
        jo: [
          [1, 3],
          [4, 1],
        ],
        laptop: [
          [2, 2],
          [1, 4],
        ],
      } as never,
      ticked: [],
    });
    assert.deepEqual(Object.fromEntries(kept.placements), {
      it: [2, 3],
      laptop: [3, 4],
    });
    assert.deepEqual(kept.crossed, [[3, 3]]);
    assert.deepEqual(Object.fromEntries(kept.marks), {
      jo: [[4, 1]],
      laptop: [[1, 4]],
    });
  });
});
