import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { CastId, Incident } from '../lib/incident';
import { type LineMoment, type Listener, lineFor } from './ghost-line';

const on = (
  id: Listener['incident']['id'],
  severity: Listener['incident']['severity'],
  rest: Partial<Listener> = {},
): Listener => ({
  incident: { id, severity, clues: [] },
  picked: null,
  said: [],
  hasMadeMaybe: false,
  clicks: 0,
  ...rest,
});
const idOf = (moment: LineMoment, listener: Listener) =>
  lineFor(moment, listener)?.id ?? null;

describe('lineFor', () => {
  it('has a line for each moment', () => {
    assert.equal(idOf('opened', on('INC-001', 'SEV-4')), 'first-incident');
    assert.equal(idOf('opened', on('INC-009', 'SEV-2')), 'maybe');
    assert.equal(idOf('opened', on('INC-010', 'SEV-1')), 'maybe');
    assert.equal(idOf('placed', on('INC-004', 'SEV-3')), 'tick');
    assert.equal(idOf('countedHint', on('INC-002', 'SEV-4')), 'hints-count');
    assert.equal(idOf('undoneNext', on('INC-002', 'SEV-4')), 'move-first');
  });

  it('has none for other incidents that open', () => {
    assert.equal(idOf('opened', on('INC-002', 'SEV-4')), null);
    assert.equal(idOf('opened', on('INC-005', 'SEV-3')), null);
  });

  it('says each once', () => {
    const said = ['first-incident', 'tick', 'hints-count', 'maybe'];
    assert.equal(idOf('opened', on('INC-001', 'SEV-4', { said })), null);
    assert.equal(idOf('placed', on('INC-001', 'SEV-4', { said })), null);
    assert.equal(idOf('countedHint', on('INC-002', 'SEV-4', { said })), null);
  });

  it('explains “beside” when someone it is said of is picked', () => {
    const jo = 'jo' as CastId;
    const bo = 'bo' as CastId;
    const clues = [
      { type: 'besideFurniture', subject: jo, furniture: 'fridge', text: '' },
      { type: 'row', subject: bo, row: 1, text: '' },
    ] as unknown as Incident['clues'];
    const listener = (picked: CastId | null, said: string[] = []) =>
      on('INC-002', 'SEV-4', {
        incident: { id: 'INC-002', severity: 'SEV-4', clues },
        picked,
        said,
      });
    assert.equal(idOf('picked', listener(jo)), 'beside');
    assert.equal(idOf('opened', listener(jo)), 'beside');
    assert.equal(idOf('picked', listener(bo)), null);
    assert.equal(idOf('picked', listener(null)), null);
    assert.equal(idOf('picked', listener(jo, ['beside'])), null);
  });

  it('tells of the number keys once faces were clicked often enough', () => {
    const listener = (clicks: number) => on('INC-002', 'SEV-4', { clicks });
    assert.equal(idOf('clicked', listener(3)), null);
    assert.equal(idOf('clicked', listener(4)), 'number-keys');
    assert.equal(idOf('clicked', listener(5)), 'number-keys');
    assert.equal(idOf('picked', listener(4)), null);
  });

  it('explains no maybe to a player who has made one', () => {
    const listener = on('INC-007', 'SEV-2', { hasMadeMaybe: true });
    assert.equal(idOf('opened', listener), null);
  });
});
