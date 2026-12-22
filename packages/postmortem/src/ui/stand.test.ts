import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { standOf } from './stand';

describe('standOf', () => {
  it('stands a figure of the new size on the baseline', () => {
    assert.deepEqual(
      standOf('token/pm-jo/standing', { width: 40, height: 64 }),
      { width: 20, height: 32, bottom: 2, shadow: { width: 20, height: 4 } },
    );
  });

  it('lifts a seated one by its seat', () => {
    const box = { width: 40, height: 64 };
    assert.equal(standOf('token/pm-jo/sitting', box, 'chair').bottom, 3);
    assert.equal(standOf('token/pm-jo/sitting', box, 'sofa').bottom, 2);
  });

  it('casts a small figure’s shadow as wide as the figure, not its box', () => {
    assert.deepEqual(
      standOf('token/leni/standing', { width: 40, height: 64 }).shadow,
      { width: 11, height: 3 },
    );
  });

  it('keeps today’s art where it was', () => {
    assert.deepEqual(
      standOf('token/pm-jo/standing', { width: 32, height: 44 }),
      { width: 16, height: 22, bottom: 0, shadow: null },
    );
    assert.equal(
      standOf('token/pm-jo/sitting', { width: 32, height: 44 }, 'chair').bottom,
      4,
    );
    assert.deepEqual(standOf('furniture/desk', { width: 48, height: 48 }), {
      width: 24,
      height: 24,
      bottom: 0,
      shadow: null,
    });
  });

  it('gives a seated one no shadow of its own', () => {
    const box = { width: 40, height: 64 };
    assert.equal(standOf('token/pm-jo/sitting', box, 'chair').shadow, null);
  });
});
