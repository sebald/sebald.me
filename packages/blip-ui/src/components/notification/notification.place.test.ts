import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { POINTER, overlaps, placeLabel } from './notification.place';

const within = { left: 0, top: 0, right: 320, bottom: 200 };
const size = { width: 100, height: 14 };
const cell = (left: number, top: number) => ({
  left,
  top,
  right: left + 24,
  bottom: top + 24,
});
const place = (
  at: ReturnType<typeof cell>,
  avoid: ReturnType<typeof cell>[] = [],
) => placeLabel({ at, avoid, size, within });

describe('a label that points at a cell', () => {
  it('stands above it, centred, its pointer touching it', () => {
    assert.deepEqual(place(cell(148, 100)), {
      side: 'above',
      left: 110,
      top: 100 - POINTER - size.height,
      pointer: 50,
    });
  });

  it('goes below in the top row, where above leaves the stage', () => {
    const { side, top } = place(cell(148, 4));
    assert.equal(side, 'below');
    assert.equal(top, 28 + POINTER);
  });

  it('goes below when above would cover any of who is the reason', () => {
    assert.equal(place(cell(148, 100), [cell(148, 76)]).side, 'below');
    assert.equal(
      place(cell(148, 100), [cell(10, 10), cell(172, 76)]).side,
      'below',
    );
    assert.equal(place(cell(148, 100), [cell(148, 124)]).side, 'above');
  });

  it('stays inside at the sides, its pointer still on the cell', () => {
    for (const left of [0, 296]) {
      const at = cell(left, 100);
      const label = place(at);
      assert.ok(label.left >= 0 && label.left + size.width <= 320);
      const tip = label.left + label.pointer;
      assert.ok(tip > at.left && tip < at.right, `${tip}`);
    }
  });

  it('covers the reason rather than leave the stage', () => {
    const label = place(cell(148, 4), [cell(148, 28)]);
    assert.equal(label.side, 'below');
  });

  it('keeps clear of the first when it can’t of all', () => {
    const [over, under] = [cell(148, 76), cell(148, 124)];
    assert.equal(place(cell(148, 100), [over, under]).side, 'below');
    assert.equal(place(cell(148, 100), [under, over]).side, 'above');
  });

  it('never covers the cell itself', () => {
    for (const top of [4, 60, 170]) {
      const at = cell(148, top);
      const label = place(at);
      assert.ok(
        !overlaps(at, {
          left: label.left,
          top: label.top,
          right: label.left + size.width,
          bottom: label.top + size.height,
        }),
      );
    }
  });
});
