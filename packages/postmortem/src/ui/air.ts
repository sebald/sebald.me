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
}

/** A face on the wide stage, in stage pixels, and the least it may shrink to */
const FACE = 26;
const LEAST_FACE = 21;

/** For the names wider than their face, of the whole row */
const NAMES_ROOM = 2.5;

/** How wide a face may be, in stage pixels: no two touch in a narrow column */
export const faceRoom = ({ width, faces }: FaceFit): number =>
  Math.max(LEAST_FACE, Math.min(FACE, (width - NAMES_ROOM) / faces - 1));
