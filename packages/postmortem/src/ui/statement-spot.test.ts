import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { airOf, moveTo, roomAfter, statementScroll } from './statement-spot';

/** Words of one, two and three lines */
const [ONE, TWO, THREE] = [28, 40.8, 61.2];

describe('airOf', () => {
  it('shares what is left over between the statements, 12 px at most', () => {
    const words = [ONE, TWO, ONE];
    assert.equal(airOf({ words, room: 300 }, 300), 12);
    assert.equal(airOf({ words, room: 3 * 41 + 15 }, 300), 5);
    assert.equal(airOf({ words, room: 3 * 41 }, 300), 0);
  });

  it('gives way before a statement does, by how high the lines really are', () => {
    // Three with 20 px left, but only 1.8 where one has three lines
    const list = { words: [ONE, ONE, ONE, THREE, ONE], room: 145 };
    const air = airOf(list, 300);
    assert.equal(air, 0.5);
  });

  it('may cost a statement no board needs to show', () => {
    const words = Array.from({ length: 8 }, () => ONE);
    assert.equal(airOf({ words, room: 4 * 41 }, 4 * 41), 0);
    assert.equal(airOf({ words, room: 4 * 41 }, 3 * 41), 12);
  });
});

describe('moveTo', () => {
  it('keeps its first statement as the question over it goes, unless another place shows more', () => {
    const wish = {
      wanted: [1],
      together: false,
      whole: [0, 1],
      gainsRoom: true,
    };
    const even = { words: [41, 41, 41, 41, 41], room: 123 };
    assert.deepEqual(moveTo(even, 0, wish), { first: 0, count: 3 });
    const highFirst = { words: [80, 41, 41, 41, 41], room: 123 };
    assert.deepEqual(moveTo(highFirst, 0, wish), { first: 1, count: 3 });
  });

  const words = [ONE, ONE, ONE, THREE, ONE, ONE];
  const list = { words, room: 125 };
  const wish = { together: false, whole: [0, 1, 2] };

  it('stays while one of the wanted is whole', () => {
    assert.equal(moveTo(list, 0, { ...wish, wanted: [2, 5] }), null);
    assert.equal(moveTo(list, 0, { ...wish, wanted: [] }), null);
  });

  it('goes to whichever of them leaves the most whole', () => {
    // With the third line of the fourth only two fit
    assert.deepEqual(moveTo(list, 0, { ...wish, wanted: [3] }), {
      first: 3,
      count: 2,
    });
    assert.deepEqual(
      moveTo(list, 0, { ...wish, whole: [3, 4], wanted: [3, 1] }),
      { first: 0, count: 3 },
    );
  });

  it('starts with the wanted one where a place further up shows no more', () => {
    const even = { words: Array.from({ length: 6 }, () => ONE), room: 82 };
    assert.deepEqual(moveTo(even, 0, { ...wish, whole: [0, 1], wanted: [3] }), {
      first: 3,
      count: 2,
    });
  });

  it('shows all of a hint’s together where they fit', () => {
    assert.deepEqual(
      moveTo(list, 0, { together: true, whole: [0, 1, 2], wanted: [2, 3] }),
      { first: 2, count: 2 },
    );
  });

  it('goes to one that is too high for the list all the same', () => {
    assert.deepEqual(
      moveTo({ words, room: 45 }, 0, { ...wish, whole: [0], wanted: [3] }),
      { first: 3, count: 0 },
    );
  });
});

describe('roomAfter', () => {
  it('lets the last ones stand on top, and no more', () => {
    const words = [ONE, ONE, ONE, ONE];
    assert.equal(roomAfter({ words, room: 100 }, 0), 18);
    assert.equal(roomAfter({ words, room: 400 }, 0), 0);
  });
});

describe('statementScroll', () => {
  it('keeps the up arrow lit and stops at the last words before the snap space', () => {
    const list = { height: 450, view: 120 };
    assert.deepEqual(statementScroll({ ...list, top: 200 }, 30), {
      top: 200,
      height: 420,
      view: 120,
    });
    assert.deepEqual(statementScroll({ ...list, top: 330 }, 30), {
      top: 300,
      height: 420,
      view: 120,
    });
  });
});
