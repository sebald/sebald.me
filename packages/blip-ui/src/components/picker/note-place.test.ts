import assert from 'node:assert/strict';
import { test } from 'node:test';

import { type Box, NOTE, type NoteRoom, notePlace } from './note-place.ts';

const box = (
  left: number,
  top: number,
  width: number,
  height: number,
): Box => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});

/** A list in a window at the left of a wide stage, its first row current */
const room = (more: Partial<NoteRoom> = {}): NoteRoom => ({
  stage: { width: 320, height: 180 },
  tall: false,
  height: 20,
  frame: box(16, 10, 120, 80),
  list: box(22, 24, 108, 50),
  row: box(22, 24, 108, 12),
  taken: [],
  ...more,
});

/** A list without a window, as wide as the stage, its values at its end */
const wide: Partial<NoteRoom> = {
  frame: box(6, 16, 308, 50),
  list: box(6, 16, 308, 50),
  row: box(6, 16, 308, 14),
};

const covers = (input: NoteRoom) => {
  const { left, top, width } = notePlace(input);
  return input.taken.filter(
    b =>
      left < b.right &&
      b.left < left + width &&
      top < b.bottom &&
      b.top < top + input.height,
  );
};

test('beside the window, at the row’s height, on the right', () => {
  assert.deepEqual(notePlace(room()), { left: 140, top: 20, width: 72 });
});

test('on the left where the right has no room', () => {
  const at = notePlace(room({ frame: box(190, 10, 120, 80) }));
  assert.equal(at.left, 190 - NOTE.margin - NOTE.width);
});

test('not over a second window: under its own where neither side is free', () => {
  const input = room({ taken: [box(146, 10, 120, 60)] });
  assert.deepEqual(notePlace(input), { left: 64, top: 94, width: 72 });
  assert.deepEqual(covers(input), []);
});

test('in a list as wide as the stage, between the labels and the values', () => {
  const input = room({
    ...wide,
    values: 270,
    taken: [box(20, 17, 40, 10), box(270, 17, 40, 10)],
  });
  assert.equal(notePlace(input).left, 270 - NOTE.margin - NOTE.width);
  assert.deepEqual(covers(input), []);
});

test('under the list where a long label leaves no room before the values', () => {
  const input = room({
    ...wide,
    values: 270,
    taken: [box(20, 17, 220, 10), box(270, 17, 40, 10)],
  });
  assert.equal(notePlace(input).top, 70);
  assert.deepEqual(covers(input), []);
});

test('at the stage’s right edge in a list without values', () => {
  const input = room({ ...wide, taken: [box(20, 17, 40, 10)] });
  assert.deepEqual(notePlace(input), { left: 244, top: 12, width: 72 });
});

test('on the stage even where every place is taken', () => {
  const input = room({ ...wide, taken: [box(0, 0, 320, 180)] });
  assert.deepEqual(notePlace(input), { left: 244, top: 12, width: 72 });
});

test('upright, under the whole list, never on the next row', () => {
  const at = notePlace(
    room({
      tall: true,
      stage: { width: 320, height: 568 },
      ...wide,
    }),
  );
  assert.deepEqual(at, { left: 6, top: 70, width: 308 });
});

test('upright, under a second window that stands under the first', () => {
  const input = room({
    tall: true,
    stage: { width: 320, height: 568 },
    frame: box(20, 20, 280, 200),
    list: box(26, 40, 268, 150),
    row: box(26, 40, 268, 14),
    taken: [box(20, 224, 280, 180)],
  });
  assert.deepEqual(notePlace(input), { left: 20, top: 408, width: 280 });
  assert.deepEqual(covers(input), []);
});

test('upright, a list down to the bottom edge keeps it on the stage and off its row', () => {
  const long = {
    tall: true,
    stage: { width: 320, height: 568 },
    frame: box(6, 16, 308, 548),
    list: box(6, 16, 308, 548),
  };
  assert.equal(notePlace(room({ ...long, row: box(6, 16, 308, 14) })).top, 544);
  assert.equal(
    notePlace(room({ ...long, row: box(6, 545, 308, 14) })).top,
    545 - NOTE.margin - 20,
  );
});

test('upright, the gap to the window before the margin at the stage’s bottom edge', () => {
  const at = notePlace(
    room({
      stage: { width: 320, height: 500 },
      tall: true,
      height: 56,
      frame: box(19, 97, 282, 343),
      list: box(32, 137, 235, 233),
      row: box(32, 155, 235, 35),
    }),
  );
  assert.equal(at.top, 440 + NOTE.margin);
});

/**
 * A dialog's menu on a 360 by 640 phone: the dialog ends at the bar of
 * controls (522), the stage under it (569)
 */
const inDialog: Partial<NoteRoom> = {
  tall: true,
  stage: { width: 320, height: 522 },
  floor: 569,
  height: 62,
  frame: box(21, 36, 278, 451),
  list: box(34, 76, 235, 398),
  row: box(34, 214, 235, 44),
};

test('upright in a dialog, over the bar of controls before over a line of the list', () => {
  assert.deepEqual(notePlace(room(inDialog)), {
    left: 21,
    top: 491,
    width: 278,
  });
});

test('upright in a dialog down to the bar, as low as the stage lets it', () => {
  const at = notePlace(room({ ...inDialog, frame: box(21, 6, 278, 510) }));
  assert.equal(at.top, 569 - NOTE.margin - 62);
});
