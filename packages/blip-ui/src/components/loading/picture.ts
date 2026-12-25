/** A shape that stands still: a path for each of its colours, the later over the earlier */
export type Shape = readonly (readonly [colour: string, path: string])[];

/** A shape at a place, in the picture's pixels. A higher `z` lies over a lower one */
export interface PlacedShape {
  shape: Shape;
  x: number;
  y: number;
  z?: number;
}

export interface LoadingPicture {
  /** Its size in its own pixels; `Loading` makes them as large as the stage has room for */
  width: number;
  height: number;
  /** How many pictures a round has, 100 ms each */
  length: number;
  /** The picture the first round starts with, where the best part comes late: it is often gone after two seconds */
  start?: number;
  /** The one shown under reduced motion */
  still: number;
  /** What stands where in picture `t`, from 0 to `length` */
  at: (t: number) => readonly PlacedShape[];
}

/** A rectangle as part of a path */
export const boxPath = (x: number, y: number, width: number, height: number) =>
  `M${x} ${y}h${width}v${height}h${-width}z`;

export interface Cue extends PlacedShape {
  from: number;
  to: number;
}

/**
 * A shape that stays where it is over several pictures is one element shown
 * for that long. Written out picture by picture, a round weighs ten times as
 * much. One lasts half a round at most, the longest `bui-cue` can show it, or
 * the whole of it
 */
export const cuesOf = ({ length, at }: LoadingPicture): Cue[] => {
  const cues: Cue[] = [];
  let open = new Map<string, Cue>();
  for (let t = 0; t < length; t++) {
    const still = new Map<string, Cue>();
    for (const placed of at(t)) {
      const { shape, x, y, z = 0 } = placed;
      const key = `${x} ${y} ${z} ${shape.join()}`;
      let cue = open.get(key);
      if (!cue) cues.push((cue = { shape, x, y, z, from: t, to: t }));
      cue.to = t + 1;
      still.set(key, cue);
    }
    open = still;
  }
  const half = Math.floor(length / 2);
  return cues
    .flatMap(cue =>
      cue.to - cue.from <= half || cue.to - cue.from === length
        ? [cue]
        : [
            { ...cue, to: cue.from + half },
            { ...cue, from: cue.from + half },
          ],
    )
    .sort((a, b) => a.z! - b.z!);
};
