import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import sharp from 'sharp';

import {
  ANCHOR,
  type ArtSet,
  type Drawing,
  guardOf,
  hasPlayer,
  isProp,
  pictures,
  playerScript,
} from './art-set';
import { type Verdict, checkSet } from './check';
import { distance, labOf, rgbAt } from './colour';
import { facesOf, headEdge } from './drawings';
import { HEAD } from './face';
import {
  DARK,
  FAINT,
  type Measures,
  edgePixels,
  measure,
  missingPixels,
} from './measure';
import { GESTURES, LEAD_IN } from './player';
import { inScript } from './view';

/** The pixels with a neighbour of nearly the same colour */
const faintPixels = ({ width, height, pixels }: Drawing) =>
  Array.from({ length: width * height }, (_, i) => i).filter(i => {
    if (!pixels[i * 4 + 3]) return false;
    const colour = labOf(rgbAt(pixels, i));
    const next = [
      ...(i % width < width - 1 ? [i + 1] : []),
      ...(i + width < width * height ? [i + width] : []),
    ];
    return next.some(j => {
      if (!pixels[j * 4 + 3]) return false;
      const step = distance(colour, labOf(rgbAt(pixels, j)));
      return step > 0 && step < FAINT;
    });
  });

/** The pixels a finding is about, for the rules that can point at some */
export function pixelsOf(
  set: ArtSet,
  { who, key, rule }: Pick<Verdict, 'who' | 'key' | 'rule'>,
): number[] {
  const drawing = set.cast[who][key];
  if (!drawing) return [];
  const { width, height, pixels } = drawing;
  const face = facesOf(set, who)[key];
  if (rule === 'holes') return missingPixels(drawing);
  if (rule === 'rim') return headEdge(drawing, face);
  if (rule === 'outline')
    return edgePixels(drawing).filter(i => labOf(rgbAt(pixels, i))[0] >= DARK);
  if (rule === 'smudged') return faintPixels(drawing);
  if (rule === 'transparent')
    return Array.from({ length: width * height }, (_, i) => i).filter(
      i => pixels[i * 4 + 3] > 0 && pixels[i * 4 + 3] < 255,
    );
  return [];
}

const CLOSE_UP = { width: 40, height: 36 };

export interface Spot {
  x: number;
  y: number;
}

const middle = (values: number[]) =>
  values.toSorted((a, b) => a - b)[values.length >> 1] ?? 0;

/** Around the head, in the middle of what is drawn there: a found face sits off centre when the head is turned */
function headSpot(set: ArtSet, who: string, key: string): Spot {
  const { width, height, pixels } = set.cast[who][key];
  const { y: top } = facesOf(set, who)[key];
  const columns: number[] = [];
  for (let y = Math.max(0, top); y < Math.min(height, top + HEAD.eyes); y++)
    for (let x = 0; x < width; x++)
      if (pixels[(y * width + x) * 4 + 3]) columns.push(x);
  return { x: middle(columns) - CLOSE_UP.width / 2, y: top - 4 };
}

/** Where to look, as the top left corners of close-ups. Gaps are all shown, of the rest the place with the most marked pixels */
export function spotsOf(
  set: ArtSet,
  finding: Pick<Verdict, 'who' | 'key' | 'rule'>,
): Spot[] {
  const { who, key, rule } = finding;
  const drawing = set.cast[who][key];
  if (!drawing) return [];
  const { width, height } = CLOSE_UP;
  let left = pixelsOf(set, finding).map(i => ({
    x: i % drawing.width,
    y: Math.floor(i / drawing.width),
  }));
  if (rule === 'rim' || left.length === 0) return [headSpot(set, who, key)];
  const inside = (spot: Spot) =>
    left.filter(
      ({ x, y }) =>
        x >= spot.x && x < spot.x + width && y >= spot.y && y < spot.y + height,
    );
  const spots: Spot[] = [];
  do {
    let best: Spot[] = [];
    for (let y = -height + 1; y < drawing.height; y += 2)
      for (let x = -width + 1; x < drawing.width; x += 2) {
        const found = inside({ x, y });
        if (found.length > best.length) best = found;
      }
    // In the middle of the picture, not at the corner that first held them all
    const centred = (values: number[], size: number) =>
      Math.round((Math.min(...values) + Math.max(...values) + 1 - size) / 2);
    spots.push({
      x: centred(
        best.map(({ x }) => x),
        width,
      ),
      y: centred(
        best.map(({ y }) => y),
        height,
      ),
    });
    left = left.filter(pixel => !best.includes(pixel));
  } while (rule === 'holes' && left.length > 0);
  return spots;
}

const COMPARED: Record<string, (measures: Measures) => number> = {
  washed: m => m.halfTones,
  smudged: m => m.smudge,
  outline: m => m.darkEdge,
  blocky: m => m.doubled,
};

/** A drawing without the fault to look at beside it: another pose of the same person, or the cast's middle one in the same pose */
export function normalFor(
  set: ArtSet,
  { who, key, rule }: Pick<Verdict, 'who' | 'key' | 'rule'>,
  findings: Pick<Verdict, 'who' | 'key' | 'rule'>[],
): { who: string; key: string; spot: Spot } | undefined {
  const shown = (person: string, name: string) => ({
    who: person,
    key: name,
    spot:
      rule === 'smudged'
        ? spotsOf(set, { who: person, key: name, rule })[0]
        : headSpot(set, person, name),
  });
  const fine = (person: string, name: string) =>
    !findings.some(f => f.who === person && f.key === name && f.rule === rule);
  if (rule === 'rim' || rule === 'face') {
    const keys = Object.keys(set.cast[who]).filter(
      name => name !== key && !isProp(name) && fine(who, name),
    );
    const guard = guardOf(set.manifest);
    const other = keys.includes(guard) ? guard : keys[0];
    return other === undefined ? undefined : shown(who, other);
  }
  const value = COMPARED[rule];
  if (!value) return undefined;
  // A dog says little about how a grown-up should look
  const alike = (person: string) =>
    Math.abs(set.cast[person][key].height / set.cast[who][key].height - 1) <
    0.15;
  const others = set.manifest.people
    .filter(person => person !== who && set.cast[person][key])
    .filter(person => fine(person, key) && alike(person))
    .toSorted(
      (a, b) =>
        value(measure(set.cast[a][key])) - value(measure(set.cast[b][key])),
    );
  const other = others[others.length >> 1];
  return other === undefined ? undefined : shown(other, key);
}

export interface Moment {
  left: string;
  right: string;
  name: string;
  /** The picture the finding shows at */
  at: number;
}

/** Takes `jo attack against bo t42` apart, to play it */
export function momentOf(where: string, { manifest }: ArtSet): Moment {
  const [, left, name, against, time] =
    /^(\S+) (\S+)(?: against (\S+))? t(\d+)$/.exec(where) ?? [];
  if (!left) throw new Error(`"${where}" is no moment in a move`);
  const { people } = manifest;
  return {
    left,
    name,
    // A gesture is played in front of the next one in the cast
    right: against ?? people[(people.indexOf(left) + 1) % people.length],
    at: Number(time),
  };
}

const png = (data: Buffer) =>
  `data:image/png;base64,${data.toString('base64')}`;

const pictureOf = async ({ width, height, pixels }: Drawing) =>
  png(
    await sharp(pixels, { raw: { width, height, channels: 4 } })
      .png()
      .toBuffer(),
  );

/** Changes with the drawing, so a decision about an older one is not kept */
const stampOf = (drawings: Drawing[]) => {
  const hash = createHash('sha256');
  for (const { pixels } of drawings) hash.update(pixels);
  return hash.digest('hex').slice(0, 12);
};

/** Writes one self-contained page to look at every finding and every drawing, and decide */
export async function review(dir: string, out: string) {
  const { set, verdicts } = await checkSet(dir);
  const { manifest, cast } = set;

  const people = await Promise.all(
    manifest.people.map(async who => {
      const faces = facesOf(set, who);
      const drawings = Object.values(cast[who]).filter(
        ({ key }) => !isProp(key),
      );
      return {
        who,
        drawings: await Promise.all(
          drawings.map(async drawing => ({
            key: drawing.key,
            width: drawing.width,
            height: drawing.height,
            head: { x: faces[drawing.key].x, y: faces[drawing.key].y },
            picture: await pictureOf(drawing),
            stamp: stampOf([drawing]),
          })),
        ),
      };
    }),
  );
  const findings = verdicts.map(verdict => {
    const { who, key, rule, text, where, reason, also } = verdict;
    const shown = key.split('>');
    return {
      id: `${who} ${key} ${rule}`,
      stamp: stampOf(shown.map(name => cast[who][name])),
      who,
      drawings: shown,
      rule,
      text,
      where,
      reason,
      pixels: pixelsOf(set, verdict),
      also,
      moment: where && momentOf(where, set),
      spots: spotsOf(set, verdict),
      normal: normalFor(set, verdict, verdicts),
    };
  });
  const data = {
    name: basename(resolve(dir)),
    guard: guardOf(manifest),
    closeUp: CLOSE_UP,
    // The middle of each person on guard, counted from where the player puts them
    middles: Object.fromEntries(
      manifest.people.map(who => {
        const guard = cast[who][guardOf(manifest)];
        const { x, y } = measure(guard).centre;
        return [
          who,
          {
            x: x - (set.atlas[who]?.[guard.key][ANCHOR] ?? 0),
            y: guard.height - guard.hang - y,
          },
        ];
      }),
    ),
    people,
    findings,
  };
  const player = hasPlayer(set)
    ? {
        atlas: set.atlas,
        pictures: pictures(set),
        room: manifest.rooms[0],
        gestures: GESTURES,
        leadIn: LEAD_IN,
      }
    : undefined;
  const page = readFileSync(new URL('review.html', import.meta.url), 'utf8');
  writeFileSync(
    out,
    page.replace(
      '/* review data */',
      () => `const DATA = ${inScript(data)};
const PLAYER = ${inScript(player ?? null)};
const MAKE = ${player ? `(() => {${playerScript(set)}\nreturn makeDuel})()` : 'null'};`,
    ),
  );
}
