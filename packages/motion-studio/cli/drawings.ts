import type { ArtSet, Drawing } from './art-set';
import { isProp } from './art-set';
import { median, rgbAt } from './colour';
import type { Face } from './face';
import { FACE_LEFT, faces } from './face';
import { type Measures, measure } from './measure';

export interface Finding {
  who: string;
  /** The drawing, or `from>to` for a change between two */
  key: string;
  rule: string;
  /** Higher is worse, comparable within a rule */
  score: number;
  text: string;
  /** The move and picture it shows in: `jo attack against bo t42` */
  where?: string;
}

/** Empty pixels closed in by the body, up to five together: more is a gap that was drawn */
const missingPixels = ({ width, height, pixels }: Drawing) => {
  const seen = new Uint8Array(width * height);
  let missing = 0;
  for (let start = 0; start < seen.length; start++) {
    if (seen[start] || pixels[start * 4 + 3]) continue;
    const open = [start];
    seen[start] = 1;
    let outside = false;
    let size = 0;
    while (open.length > 0) {
      const i = open.pop()!;
      const x = i % width;
      const y = (i / width) | 0;
      size++;
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1)
        outside = true;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const [nx, ny] = [x + dx, y + dy];
        const next = ny * width + nx;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        if (seen[next] || pixels[next * 4 + 3]) continue;
        seen[next] = 1;
        open.push(next);
      }
    }
    if (!outside && size <= 5) missing += size;
  }
  return missing;
};

/** 0 when colours change on odd and even lines alike, 1 when only on every second: pixels of double size */
const doubled = ({ width, height, pixels }: Drawing) => {
  const colour = (x: number, y: number) => {
    const i = y * width + x;
    return pixels[i * 4 + 3] ? rgbAt(pixels, i) : -1;
  };
  const columns = [0, 0];
  const rows = [0, 0];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (x > 0 && colour(x, y) !== colour(x - 1, y)) columns[x & 1]++;
      if (y > 0 && colour(x, y) !== colour(x, y - 1)) rows[y & 1]++;
    }
  return (
    Math.max(...columns) / (columns[0] + columns[1]) +
    Math.max(...rows) / (rows[0] + rows[1]) -
    1
  );
};

// Set between Pushback's worst good drawing (1.8 times the cast's) and its
// weakest noticed one (2.0). A good drawing made later reached 1.89, so the gap
// is no wider than that. Planted damage starts above 4
const SMUDGED = 1.9;

const percent = (share: number) => `${(share * 100).toFixed(0)} %`;

/** Finding faces is the slow part, and a person's drawings mostly stay the same between two calls */
const knownFaces = new Map<
  string,
  { pixels: Buffer[]; faces: Record<string, Face> }
>();
export const facesOf = ({ cast, manifest }: ArtSet, who: string) => {
  const pixels = Object.values(cast[who]).map(drawing => drawing.pixels);
  const hit = knownFaces.get(who);
  if (
    hit?.pixels.length === pixels.length &&
    hit.pixels.every((buffer, i) => buffer === pixels[i])
  )
    return hit.faces;
  const found = faces(cast[who], manifest.eyes[who]);
  knownFaces.set(who, { pixels, faces: found });
  return found;
};

/** Judges single drawings. The limits compare with the cast: falling behind the others is the fault a player sees */
export function checkDrawings(set: ArtSet): Finding[] {
  const people = set.manifest.people.map(who => ({
    who,
    drawings: Object.values(set.cast[who]).filter(({ key }) => !isProp(key)),
  }));
  // The median of each person's median, so one bad person cannot move it
  const usual = (value: (measures: Measures) => number) =>
    median(
      people.map(({ drawings }) =>
        median(drawings.map(drawing => value(measure(drawing)))),
      ),
    );
  const halfTones = usual(m => m.halfTones);
  const smudge = usual(m => m.smudge);
  const darkEdge = usual(m => m.darkEdge);

  const findings: Finding[] = [];
  for (const { who, drawings } of people) {
    const faces = facesOf(set, who);
    for (const drawing of drawings) {
      const { key } = drawing;
      const add = (rule: string, score: number, text: string) =>
        findings.push({ who, key, rule, score, text });
      const m = measure(drawing);
      if (m.halfTones > halfTones * 1.75)
        add(
          'washed',
          m.halfTones,
          `half-tones ${percent(m.halfTones)}, cast ${percent(halfTones)}`,
        );
      if (m.smudge > smudge * SMUDGED)
        add(
          'smudged',
          m.smudge / smudge,
          `${(m.smudge / smudge).toFixed(1)} times the cast's faint colour steps for each clear line`,
        );
      if (m.darkEdge < darkEdge * 0.72)
        add(
          'outline',
          1 - m.darkEdge,
          `${percent(m.darkEdge)} of the edge is dark, cast ${percent(darkEdge)}`,
        );
      if (m.translucent > 0)
        add(
          'transparent',
          m.translucent,
          `${m.translucent} half transparent pixels`,
        );
      const missing = missingPixels(drawing);
      if (missing > 0) add('holes', missing, `${missing} missing pixels`);
      const double = doubled(drawing);
      if (double > 0.5) add('blocky', double, 'pixels of double size');
      const { colour, usual: full, here } = faces[key];
      if (here < full * FACE_LEFT)
        add(
          'face',
          1 - here / full,
          `middle of the face: ${here} pixels of ${colour}, usually ${full}`,
        );
    }
  }
  return findings;
}
