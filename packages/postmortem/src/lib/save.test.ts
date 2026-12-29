import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import inc007 from '../incidents/inc-007.json' with { type: 'json' };
import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { type Incident, type IncidentId, parseIncident } from './incident';
import { act, emptyBoard } from './play';
import { onboarded, statusOf } from './progress';
import {
  DRAFTS_SAVE_KEY,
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

  describe('from version 6, before Day One had its new steps', () => {
    const best = { timeMs: 9, hints: 1, rejected: 2, misses: 3 };
    const halfPlayed = {
      ...best,
      board: {
        placements: { jo: [4, 4], leni: [2, 2] },
        crossed: [[1, 3]],
        marks: { bo: [[5, 1]] },
        ticked: [0, 5],
        selfTicked: [5],
      },
      hinted: ['a hint'],
      missed: ['an arrangement'],
    };
    /** Everything a player can have beside Day One */
    const played = {
      version: 6,
      incidents: {
        'INC-001': { current: null, best },
        'INC-002': { current: halfPlayed, best: null },
        'INC-030': { current: halfPlayed, best },
      },
      last: 'INC-030',
      solvedLast: 'INC-001',
      said: ['first-incident', 'beside', 'tick'],
    };
    const read = (onboarding: object, dayOne?: object, last = played.last) =>
      parseSave(
        JSON.stringify({
          ...played,
          last,
          onboarding,
          incidents: {
            ...played.incidents,
            ...(dayOne && { 'INC-000': dayOne }),
          },
        }),
      );
    const kept = (save: Save) => {
      const { 'INC-000': _, ...incidents } = save.incidents;
      return { incidents, solvedLast: save.solvedLast, said: save.said };
    };
    const { incidents, solvedLast, said } = played;

    it('starts Day One over if it was half done, and keeps all else', () => {
      const save = read(
        { skipped: false, beats: 7 },
        { current: halfPlayed, best: null },
        'INC-000',
      );
      assert.deepEqual(save.onboarding, { skipped: false, beats: 0 });
      assert.deepEqual(save.incidents['INC-000'], {
        current: null,
        best: null,
      });
      assert.deepEqual(kept(save), { incidents, solvedLast, said });
      assert.equal(statusOf(save, 'INC-000' as IncidentId), 'open');
    });

    it('leaves Day One done where it was done', () => {
      const save = read({ skipped: false, beats: 15 }, { current: null, best });
      assert.deepEqual(save.incidents['INC-000'], { current: null, best });
      assert.equal(statusOf(save, 'INC-000' as IncidentId), 'resolved');
      assert.ok(onboarded(save));
      assert.deepEqual(kept(save), { incidents, solvedLast, said });
      assert.equal(save.last, 'INC-030');
    });

    it('leaves Day One done for who was playing it again', () => {
      const save = read(
        { skipped: false, beats: 4 },
        { current: halfPlayed, best },
      );
      assert.deepEqual(save.incidents['INC-000'], { current: null, best });
      assert.equal(statusOf(save, 'INC-000' as IncidentId), 'resolved');
      assert.deepEqual(kept(save), { incidents, solvedLast, said });
    });

    it('leaves Day One skipped, and a save that never saw it as it was', () => {
      const save = read({ skipped: true, beats: 2 });
      assert.deepEqual(save.onboarding, { skipped: true, beats: 0 });
      assert.equal(save.incidents['INC-000'], undefined);
      assert.deepEqual(kept(save), { incidents, solvedLast, said });
      const fresh = { ...emptySave(), version: 6 };
      assert.deepEqual(parseSave(JSON.stringify(fresh)), emptySave());
    });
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
    assert.deepEqual(save.onboarding, { skipped: true, beats: 0 });
    assert.deepEqual(Object.keys(save.incidents), ['INC-000']);
    assert.deepEqual(save.incidents['INC-000']?.best, run);
    assert.equal(save.incidents['INC-000']?.current, null);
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
    // What was INC-009 then is INC-028 now
    assert.deepEqual(Object.keys(save.incidents), ['INC-000', 'INC-028']);
    assert.deepEqual(save.incidents['INC-028']!.best, run);
    assert.equal(save.incidents['INC-028']!.current!.timeMs, 9);
    assert.deepEqual(save.onboarding, { skipped: false, beats: 0 });
    assert.deepEqual(save.said, ['countedHint']);
    assert.equal(save.last, null);
    // It stands for the severity the player has reached, which still holds
    assert.equal(save.solvedLast, 'INC-045');
    const other = parseSave(JSON.stringify(written('INC-009')));
    assert.equal(other.last, 'INC-028');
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
    // INC-010 and INC-049 then
    assert.deepEqual(Object.keys(save.incidents), ['INC-044', 'INC-037']);
    assert.equal(save.last, null);
  });

  it('carries every incident over to its new number, from version 5', () => {
    const run = (timeMs: number) => ({
      timeMs,
      hints: 1,
      rejected: 2,
      misses: 3,
    });
    const solved = (timeMs: number) => ({ current: null, best: run(timeMs) });
    const inPlay = {
      current: {
        ...run(7),
        board: {
          placements: { jo: [4, 2] },
          crossed: [[2, 1]],
          marks: { bo: [[5, 3]] },
          ticked: [0, 2],
          selfTicked: [2],
        },
        hinted: ['place jo'],
        missed: ['[["jo",[4,2]]]'],
      },
      best: run(8),
    };
    const old = {
      ...emptySave(),
      version: 5,
      onboarding: { skipped: false, beats: 12 },
      incidents: {
        'INC-000': solved(100),
        'INC-001': solved(101),
        // These two and the next two hand their numbers on to each other
        'INC-002': solved(102),
        'INC-014': solved(114),
        'INC-005': inPlay,
        'INC-019': solved(119),
        'INC-050': solved(150),
      },
      last: 'INC-005',
      solvedLast: 'INC-014',
      said: ['first-incident', 'tick'],
    };
    assert.deepEqual(parseSave(JSON.stringify(old)), {
      ...old,
      version: SAVE_VERSION,
      onboarding: { skipped: false, beats: 0 },
      incidents: {
        'INC-000': solved(100),
        'INC-001': solved(101),
        'INC-005': solved(102),
        'INC-002': solved(114),
        'INC-019': inPlay,
        'INC-030': solved(119),
        'INC-050': solved(150),
      },
      last: 'INC-019',
      solvedLast: 'INC-002',
    });
  });

  it('leaves the number of a draft after them as it is', () => {
    const played = {
      current: null,
      best: { timeMs: 9, hints: 0, rejected: 0, misses: 0 },
    };
    const storage = memory();
    storage.setItem(
      DRAFTS_SAVE_KEY,
      JSON.stringify({
        ...emptySave(),
        version: 5,
        incidents: { 'INC-051': played, 'INC-014': played },
        last: 'INC-051',
      }),
    );
    const save = loadSave(storage, DRAFTS_SAVE_KEY);
    assert.deepEqual(save.incidents, { 'INC-051': played, 'INC-002': played });
    assert.equal(save.last, 'INC-051');
  });

  it('gives all fifty incidents a new number each, and Day One none', () => {
    const numbered = Array.from(
      { length: 51 },
      (_, n) => `INC-${String(n).padStart(3, '0')}`,
    );
    const save = parseSave(
      JSON.stringify({
        ...emptySave(),
        version: 5,
        incidents: Object.fromEntries(
          numbered.map((id, timeMs) => [
            id,
            {
              current: null,
              best: { timeMs, hints: 0, rejected: 0, misses: 0 },
            },
          ]),
        ),
        last: 'INC-000',
      }),
    );
    assert.deepEqual(Object.keys(save.incidents).toSorted(), numbered);
    assert.equal(save.last, 'INC-000');
    assert.equal(save.solvedLast, null);
    assert.deepEqual(
      numbered.map(id => save.incidents[id as IncidentId]!.best!.timeMs),
      // prettier-ignore
      [
        0,
        1, 14, 13, 12, 2, 28, 3, 34, 41, 23,
        6, 16, 46, 25, 35, 40, 36, 17, 5, 15, 29, 22, 47, 30, 24, 4,
        42, 9, 18, 19, 8, 7, 37, 44, 32, 31, 49, 26, 33, 39, 48, 43,
        20, 10, 11, 38, 21, 27, 45, 50,
      ],
    );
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
    const result = parseIncident(inc007);
    assert.ok(result.ok);
    const best = { timeMs: 90_000, hints: 1, rejected: 0, misses: 0 };
    const old: unknown = {
      ...emptySave(),
      incidents: {
        'INC-001': { current: null, best },
        'INC-007': {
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
      last: 'INC-007',
    };
    const save = parseSave(JSON.stringify(old));
    assert.deepEqual(save, old);
    const kept = fromSaved(
      result.incident,
      save.incidents['INC-007']!.current!.board,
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
