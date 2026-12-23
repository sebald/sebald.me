export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export const overlaps = (a: Box, b: Box) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/** The pointer's rows: how far its tip reaches past the label, in the kit's floored pixels */
export const POINTER = 5;

/**
 * From the label's side to the pointer's centre at the least: the stepped
 * corner and half the pointer
 */
const CORNER = 7;

/** Between the label and the edge of what it has to stay inside */
const MARGIN = 1;

export interface LabelPlace {
  /** The side of the thing pointed at that the label is on */
  side: 'above' | 'below';
  left: number;
  top: number;
  /** The pointer's centre, from the label's left side */
  pointer: number;
}

/**
 * Where a label goes that points at something, all in the kit's floored pixels (`--bui-px`): above
 * it (a finger hides what is below), or below when above would cover one of
 * `avoid` or leave `within`. Moved sideways to stay inside, its pointer
 * staying on the thing. With no side that is clear, inside comes before
 * uncovered (words cut off say nothing), and the first of `avoid` before
 * the rest
 */
export const placeLabel = ({
  at,
  avoid,
  size,
  within,
}: {
  at: Box;
  avoid: readonly Box[];
  size: { width: number; height: number };
  within: Box;
}): LabelPlace => {
  const centre = (at.left + at.right) / 2;
  const left = Math.round(
    Math.max(
      within.left + MARGIN,
      Math.min(centre - size.width / 2, within.right - MARGIN - size.width),
    ),
  );
  const pointer = Math.round(
    Math.max(CORNER, Math.min(centre - left, size.width - CORNER)),
  );
  const on = (side: LabelPlace['side']) => {
    const top = Math.round(
      side === 'above' ? at.top - POINTER - size.height : at.bottom + POINTER,
    );
    const box = {
      left,
      top,
      right: left + size.width,
      bottom: top + size.height,
    };
    return {
      place: { side, left, top, pointer },
      inside: top >= within.top && box.bottom <= within.bottom,
      // How many of `avoid`, from the first, it leaves uncovered
      clear: [...avoid.map(other => overlaps(box, other)), true].indexOf(true),
    };
  };
  const above = on('above');
  const below = on('below');
  const isBelowBetter =
    above.inside === below.inside
      ? below.inside && below.clear > above.clear
      : below.inside;
  return (isBelowBetter ? below : above).place;
};
