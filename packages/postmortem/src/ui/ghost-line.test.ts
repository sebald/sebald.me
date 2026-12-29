import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { GHOST_LINES } from '../incidents/ghost-lines';
import type { CastId, Incident } from '../lib/incident';
import { emptyBoard } from '../lib/play';
import {
  givesWay,
  type LineMoment,
  type Listener,
  lineFor,
  toldClue,
} from './ghost-line';

const on = (
  id: Listener['incident']['id'],
  severity: Listener['incident']['severity'],
  rest: Partial<Listener> = {},
): Listener => ({
  incident: { id, severity, clues: [], cast: [] },
  picked: null,
  said: [],
  hasMadeMaybe: false,
  clicks: 0,
  told: 0,
  ...rest,
});
const idOf = (moment: LineMoment, listener: Listener) =>
  lineFor(moment, listener)?.id ?? null;

describe('lineFor', () => {
  it('has a line for each moment', () => {
    assert.equal(idOf('opened', on('INC-001', 'SEV-4')), 'first-incident');
    assert.equal(idOf('opened', on('INC-028', 'SEV-2')), 'maybe');
    assert.equal(idOf('opened', on('INC-044', 'SEV-1')), 'maybe');
    assert.equal(idOf('placed', on('INC-026', 'SEV-3')), 'tick');
    assert.equal(idOf('countedHint', on('INC-005', 'SEV-4')), 'hints-count');
    assert.equal(idOf('undoneNext', on('INC-005', 'SEV-4')), 'move-first');
  });

  it('gives way to one about whoever is picked, unless it still asks for something', () => {
    assert.deepEqual(
      GHOST_LINES.filter(line => !givesWay(line)).map(({ id }) => id),
      ['hints-count', 'maybe', 'move-first'],
    );
  });

  it('waits with what it says of ticks for a statement to say it of', () => {
    assert.equal(idOf('placed', on('INC-026', 'SEV-3', { told: null })), null);
  });

  it('has none for other incidents that open', () => {
    assert.equal(idOf('opened', on('INC-005', 'SEV-4')), null);
    assert.equal(idOf('opened', on('INC-019', 'SEV-3')), null);
  });

  it('says each once', () => {
    const said = ['first-incident', 'tick', 'hints-count', 'maybe'];
    assert.equal(idOf('opened', on('INC-001', 'SEV-4', { said })), null);
    assert.equal(idOf('placed', on('INC-001', 'SEV-4', { said })), null);
    assert.equal(idOf('countedHint', on('INC-005', 'SEV-4', { said })), null);
  });

  it('explains “beside” when someone it is said of is picked', () => {
    const jo = 'jo' as CastId;
    const bo = 'bo' as CastId;
    const clues = [
      { type: 'besideFurniture', subject: jo, furniture: 'fridge', text: '' },
      { type: 'row', subject: bo, row: 1, text: '' },
    ] as unknown as Incident['clues'];
    const listener = (picked: CastId | null, said: string[] = []) =>
      on('INC-005', 'SEV-4', {
        incident: { id: 'INC-005', severity: 'SEV-4', clues, cast: [] },
        picked,
        said,
      });
    assert.equal(idOf('picked', listener(jo)), 'beside');
    assert.equal(idOf('opened', listener(jo)), 'beside');
    assert.equal(idOf('picked', listener(bo)), null);
    assert.equal(idOf('picked', listener(null)), null);
    assert.equal(idOf('picked', listener(jo, ['beside'])), null);
  });

  it('says where Leni can be when Leni is picked, before anything else', () => {
    const [leni, jo] = ['leni', 'jo'] as CastId[] as [CastId, CastId];
    const cast = [
      { id: leni, character: 'leni' },
      { id: jo, character: 'jo' },
    ] as unknown as Incident['cast'];
    const clues = [
      { type: 'besideFurniture', subject: leni, furniture: 'fridge', text: '' },
    ] as unknown as Incident['clues'];
    const listener = (picked: CastId | null, said: string[] = []) =>
      on('INC-001', 'SEV-4', {
        incident: { id: 'INC-001', severity: 'SEV-4', clues, cast },
        picked,
        said: ['first-incident', ...said],
      });
    for (const moment of ['opened', 'picked', 'clicked'] as const)
      assert.equal(idOf(moment, listener(leni)), 'leni');
    assert.equal(idOf('placed', listener(leni, ['tick'])), null);
    assert.equal(idOf('picked', listener(jo)), null);
    assert.equal(idOf('picked', listener(null)), null);
    assert.equal(idOf('picked', listener(leni, ['leni'])), 'beside');
  });

  it('tells of the number keys once faces were clicked often enough', () => {
    const listener = (clicks: number) => on('INC-005', 'SEV-4', { clicks });
    assert.equal(idOf('clicked', listener(3)), null);
    assert.equal(idOf('clicked', listener(4)), 'number-keys');
    assert.equal(idOf('clicked', listener(5)), 'number-keys');
    assert.equal(idOf('picked', listener(4)), null);
  });

  it('explains no maybe to a player who has made one', () => {
    const listener = on('INC-032', 'SEV-2', { hasMadeMaybe: true });
    assert.equal(idOf('opened', listener), null);
  });
});

describe('the statement the ghost points at when it speaks of ticks', () => {
  const [jo, bo] = ['jo', 'bo'] as CastId[] as [CastId, CastId];
  const clues = [
    { type: 'roomCount', subject: jo, room: 'K', count: 0, text: '' },
    { type: 'alone', subject: jo, room: null, text: '' },
    { type: 'byWindow', subject: jo, text: '' },
    { type: 'besidePerson', subject: bo, other: jo, text: '' },
  ] as unknown as Incident['clues'];
  const ticked = (...clue: number[]) => ({
    ...emptyBoard(),
    ticked: new Set(clue),
    selfTicked: new Set(clue),
  });
  const told = (after: ReturnType<typeof ticked>, ticksOff = true) =>
    toldClue({ clues }, jo, ticked(), after, ticksOff);

  it('is one that has just ticked itself, their own before another’s', () => {
    assert.equal(told(ticked(2)), 2);
    assert.equal(told(ticked(3)), 3);
    assert.equal(told(ticked(2, 3)), 2);
    assert.equal(toldClue({ clues }, jo, ticked(2), ticked(2, 3), true), 3);
  });

  it('is none where nothing has', () => {
    assert.equal(told(ticked()), null);
    assert.equal(toldClue({ clues }, jo, ticked(2), ticked(2), true), null);
  });

  it('is their own where the player ticks, but not “None of the cast was in …”, which does not name them', () => {
    assert.equal(told(ticked(), false), 1);
  });
});
