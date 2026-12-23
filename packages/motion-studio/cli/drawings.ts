import type { ArtSet } from './art-set';
import { type Drawing, guardOf, isProp } from './art-set';
import { type Lab, distance, labOf, median, rgbAt } from './colour';
import type { Face } from './face';
import { FACE_LEFT, HEAD, faces } from './face';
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

// Set between Pushback's worst good drawing (1.8 times the cast's) and its
// weakest noticed one (2.0). A good drawing made later reached 1.89, so the gap
// is no wider than that. Planted damage starts above 4
const SMUDGED = 1.9;

// OKLab distance. Pushback's drawings reach 0.114, from turned heads and hands
// in the hair; the two seen by eye in Postmortem's endings have 0.18 and 0.25
const RIM = 0.14;

/** The pixels around the top of the head, down to the eyes: below, collars and shoulders come and go with the pose */
export const headEdge = (
  { width, height, pixels }: Drawing,
  { x: left, y: top }: Pick<Face, 'x' | 'y'>,
) => {
  const on = (x: number, y: number) =>
    x >= 0 &&
    y >= 0 &&
    x < width &&
    y < height &&
    pixels[(y * width + x) * 4 + 3] > 0;
  const edge: number[] = [];
  for (let y = top; y < top + HEAD.eyes; y++)
    for (let x = left; x < left + HEAD.width; x++)
      if (
        on(x, y) &&
        !(on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1))
      )
        edge.push(y * width + x);
  return edge;
};

const middleColour = (colours: Lab[]) =>
  [0, 1, 2].map(i => median(colours.map(colour => colour[i]))) as Lab;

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
  const found = faces(cast[who], manifest.eyes[who], guardOf(manifest));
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
    const rims = new Map(
      drawings.map(drawing => [
        drawing.key,
        middleColour(
          headEdge(drawing, faces[drawing.key]).map(i =>
            labOf(rgbAt(drawing.pixels, i)),
          ),
        ),
      ]),
    );
    const usualRim = middleColour([...rims.values()]);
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
      const rim = distance(rims.get(key)!, usualRim);
      // Of two drawings neither is the usual one
      if (drawings.length > 2 && rim > RIM)
        add(
          'rim',
          rim,
          "the edge of the head has another colour than in this person's other drawings",
        );
      const { missing, doubled } = m;
      if (missing > 0) add('holes', missing, `${missing} missing pixels`);
      if (doubled > 0.5) add('blocky', doubled, 'pixels of double size');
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
