/**
 * Where a row's description box goes: the first place that covers nothing.
 * Boxes in stage pixels, from the corner of what the note is rendered into
 * (the stage, or a dialog)
 */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * The description box: its width, and the stage's margin, which is also
 * its gap to what it stands beside (over the window it would cover a row's
 * value at its end)
 */
export const NOTE = { width: 72, margin: 4 } as const;

export interface NoteRoom {
  stage: { width: number; height: number };
  /**
   * The stage's bottom edge, where that is not `stage.height`: a dialog ends
   * at the bar of controls, which its scrim has out of play
   */
  floor?: number;
  tall: boolean;
  /** The note's own height, once it is there to measure */
  height: number;
  row: Box;
  /** The list, without its position and its rail */
  list: Box;
  /** The window the list sits in; without one, the whole Picker */
  frame: Box;
  /** Where the list's values start, the furthest left of them */
  values?: number;
  /** What it must not cover: the other windows and, on the wide stage, the words */
  taken: Box[];
}

const overlap = (a: Box, b: Box) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

export const notePlace = ({
  stage,
  floor = stage.height,
  tall,
  height,
  row,
  list,
  frame,
  values,
  taken,
}: NoteRoom): { left: number; top: number; width: number } => {
  const { width, margin } = NOTE;
  const free = (at: { left: number; top: number }, width: number) =>
    !taken.some(box =>
      overlap({ ...at, right: at.left + width, bottom: at.top + height }, box),
    );

  // Held upright the list is as wide as the stage: the box goes under it, as
  // wide as it, or under what stands there; without room along the stage's
  // bottom edge, or over the row where the row is there. The bar under a
  // dialog is room too: it is dimmed, the list's last line is the way out
  if (tall) {
    const { left } = frame;
    const wide = frame.right - left;
    const lowest = floor - margin - height;
    const under = [frame, ...taken]
      .map(box => ({ left, top: box.bottom + margin }))
      // The gap to the window goes before the stage's margin
      .filter(({ top }) => top > frame.bottom && top + height <= floor)
      .sort((a, b) => a.top - b.top);
    const [first] = under;
    const top =
      (under.find(at => free(at, wide)) ?? first)?.top ??
      (lowest >= row.bottom
        ? lowest
        : Math.max(margin, row.top - margin - height));
    return { left, top, width: wide };
  }

  const max = stage.width - margin - width;
  const atRow = Math.max(margin, row.top - margin);
  const beside = (box: Box) => [
    { left: box.right + margin, top: atRow },
    { left: box.left - margin - width, top: atRow },
  ];
  const places = [
    ...beside(frame),
    ...beside(list),
    // Inside the list, between its labels and its values
    ...(values === undefined
      ? []
      : [{ left: values - margin - width, top: atRow }]),
    // Where the row has no value the stage's right edge is free
    { left: max, top: atRow },
    {
      left: Math.min(frame.right - width, max),
      top: frame.bottom + margin,
    },
  ].filter(
    ({ left, top }) =>
      left >= margin && left <= max && top + height <= stage.height - margin,
  );
  const clear = places.find(at => free(at, width));
  // Everything is full: beside the window or the list if that is on the
  // stage, else its right edge
  const [first] = [...beside(frame), ...beside(list)].filter(
    ({ left }) => left >= margin && left <= max,
  );
  return { ...(clear ?? first ?? { left: max, top: atRow }), width };
};
