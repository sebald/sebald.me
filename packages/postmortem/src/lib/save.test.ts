import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import inc003 from '../incidents/inc-003.json' with { type: 'json' };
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

  it('reads the ticks of a board from before they came by themselves as the player’s own', () => {
    const run = { timeMs: 9, hints: 1, rejected: 2 };
    const board = {
      placements: { jo: [4, 2] },
      crossed: [],
      marks: {},
      ticked: [0],
    };
    const old = {
      ...emptySave(),
      incidents: { 'INC-000': { current: { ...run, board }, best: null } },
    };
    const saved = parseSave(JSON.stringify(old)).incidents['INC-000']!.current!;
    assert.deepEqual(saved.board, { ...board, selfTicked: [] });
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
    for (const odd of ['null', '3', '"postmortem"', '[]', '{}'])
      assert.deepEqual(parseSave(odd), emptySave(), odd);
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

  it('starts the incidents with new statements over, and nothing else', () => {
    const run = { timeMs: 9, hints: 1, rejected: 2, misses: 0 };
    const current = { ...run, board: toSaved(emptyBoard()) };
    const written = (last: string) => ({
      ...emptySave(),
      version: 3,
      onboarding: { skipped: false, beats: 4 },
      incidents: {
        'INC-000': { current: null, best: run },
        'INC-009': { current, best: run },
        'INC-010': { current, best: null },
        'INC-011': { current: null, best: run },
        'INC-021': { current, best: run },
        'INC-045': { current, best: run },
      },
      last,
      solvedLast: 'INC-011',
      said: ['countedHint'],
    });
    const save = parseSave(JSON.stringify(written('INC-010')));
    assert.deepEqual(Object.keys(save.incidents), ['INC-000', 'INC-009']);
    assert.deepEqual(save.incidents['INC-009']!.best, run);
    assert.equal(save.incidents['INC-009']!.current!.timeMs, 9);
    assert.deepEqual(save.onboarding, { skipped: false, beats: 4 });
    assert.deepEqual(save.said, ['countedHint']);
    assert.equal(save.last, null);
    // It stands for the severity the player has reached, which still holds
    assert.equal(save.solvedLast, 'INC-011');
    const other = parseSave(JSON.stringify(written('INC-009')));
    assert.equal(other.last, 'INC-009');
  });

  it('starts the two after them over too, from version 4', () => {
    const best = { timeMs: 9, hints: 1, rejected: 2, misses: 0 };
    const played = { current: null, best };
    const save = parseSave(
      JSON.stringify({
        ...emptySave(),
        version: 4,
        incidents: {
          'INC-010': played,
          'INC-039': played,
          'INC-049': played,
          'INC-050': played,
        },
        last: 'INC-050',
      }),
    );
    assert.deepEqual(Object.keys(save.incidents), ['INC-010', 'INC-049']);
    assert.equal(save.last, null);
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

  it('keeps which ticks came by themselves, and opens those of someone it drops', () => {
    const it = incident();
    const saved = {
      ...toSaved(emptyBoard()),
      ticked: [0, 1, 2],
      selfTicked: [0, 1, 7],
    };
    const [first, second] = [0, 1].map(clue => it.clues[clue]!.subject);
    assert.notEqual(first, second);
    const position = [...it.solution].find(([id]) => id === first)![1];
    const kept = fromSaved(it, {
      ...saved,
      placements: { [first!]: position, [second!]: [9, 9] } as never,
    });
    assert.deepEqual([...kept.ticked], [0, 2]);
    assert.deepEqual([...kept.selfTicked], [0]);
  });

  it('opens a save from when Kim stood in Rosa’s place, without Kim', () => {
    const result = parseIncident(inc003);
    assert.ok(result.ok);
    const best = { timeMs: 90_000, hints: 1, rejected: 0, misses: 0 };
    const old: unknown = {
      ...emptySave(),
      incidents: {
        'INC-001': { current: null, best },
        'INC-003': {
          current: {
            ...best,
            board: {
              placements: { boss: [4, 2], kim: [1, 6] },
              crossed: [[2, 1]],
              marks: { kim: [[5, 3]], lena: [[5, 3]] },
              ticked: [2, 3],
              selfTicked: [2, 3],
            },
            hinted: ['place kim'],
            missed: ['[["boss",[4,2]],["kim",[1,6]]]'],
          },
          best: null,
        },
      },
      last: 'INC-003',
    };
    const save = parseSave(JSON.stringify(old));
    assert.deepEqual(save, old);
    const kept = fromSaved(
      result.incident,
      save.incidents['INC-003']!.current!.board,
    );
    assert.deepEqual([...kept.placements], [['boss', [4, 2]]]);
    assert.deepEqual([...kept.marks], [['lena', [[5, 3]]]]);
    assert.deepEqual([...kept.crossed], [[2, 1]]);
    assert.deepEqual([...kept.ticked], [3]);
    assert.deepEqual([...kept.selfTicked], [3]);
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
      selfTicked: [],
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
