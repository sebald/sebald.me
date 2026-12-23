import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import sharp from 'sharp';

import { type ArtSet, type Drawing, guardOf, isProp } from './art-set';
import { type Verdict, checkSet } from './check';
import { labOf, rgbAt } from './colour';
import { facesOf, headEdge } from './drawings';
import { HEAD } from './face';
import { DARK, edgePixels, missingPixels } from './measure';
import { type Shot, playShots } from './strip';
import { inScript } from './view';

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
  if (rule === 'transparent')
    return Array.from({ length: width * height }, (_, i) => i).filter(
      i => pixels[i * 4 + 3] > 0 && pixels[i * 4 + 3] < 255,
    );
  return [];
}

/** `jo attack against bo t42`, as the pictures before, at and after that moment */
export function shotOf(where: string, { manifest }: ArtSet): Shot {
  const [, left, name, against, time] =
    /^(\S+) (\S+)(?: against (\S+))? t(\d+)$/.exec(where) ?? [];
  if (!left) throw new Error(`"${where}" is no moment in a move`);
  const { people, rooms } = manifest;
  // `trace` writes a picture down after its tick, the strip before it
  const at = Number(time) + 1;
  return {
    left,
    name,
    right: against ?? people[(people.indexOf(left) + 1) % people.length],
    times: [at - 1, at, at + 1],
    room: rooms[0],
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

  const played = verdicts.filter(({ where }) => where);
  const rows =
    played.length > 0
      ? await playShots(
          set,
          played.map(({ where }) => shotOf(where!, set)),
        )
      : [];
  const frames = new Map(played.map((verdict, i) => [verdict, rows[i]]));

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
    const { who, key, rule, text, where, reason } = verdict;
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
      frames: frames.get(verdict)?.map(png),
    };
  });
  const data = {
    name: basename(resolve(dir)),
    guard: guardOf(manifest),
    head: HEAD,
    people,
    findings,
  };
  const page = readFileSync(new URL('review.html', import.meta.url), 'utf8');
  writeFileSync(
    out,
    page.replace('/* review data */', () => `const DATA = ${inScript(data)};`),
  );
}
