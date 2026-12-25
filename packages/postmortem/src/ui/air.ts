/**
 * How much of the wide column's extra spacing fits, from 0 (as close as it
 * gets) to 1: `spare` is the height left over at 0, `lacking` the height
 * missing at 1. The spacing grows evenly with it, so the share between is
 * where the statements just fill their room
 */
export const airFor = ({
  spare,
  lacking,
}: {
  spare: number;
  lacking: number;
}): number => {
  if (lacking <= 0) return 1;
  if (spare <= 0) return 0;
  return spare / (spare + lacking);
};

interface FaceFit {
  /** The cast row's width in stage pixels */
  width: number;
  /** The cast and the X */
  faces: number;
  /** CSS pixels per stage pixel */
  scale: number;
}

/** A face's art on the wide stage, in stage pixels, and the least it may shrink to */
const FACE = 26;
const LEAST_FACE = 19;

/** What a face takes beside its art: its border, and a gap where two pointed at still stand apart */
const BORDER = 1;
const GAP = 1;

/** The gap's part in CSS pixels, whatever the scale */
const GAP_CSS = 2;

/** What the X stands further apart than the others */
const X_APART = 1;

/** How wide a face's art may be, in stage pixels: no two touch in a narrow column */
export const faceRoom = ({ width, faces, scale }: FaceFit): number =>
  Math.max(
    LEAST_FACE,
    Math.min(
      FACE,
      (width - X_APART) / faces - BORDER * 2 - GAP - GAP_CSS / scale,
    ),
  );

/** Whether a face has less room than it would take */
export const isTight = (room: number) => room < FACE;
