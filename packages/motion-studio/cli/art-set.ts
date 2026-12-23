import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

/** One drawing as plain RGBA pixels */
export interface Drawing {
  who: string;
  key: string;
  width: number;
  height: number;
  pixels: Buffer;
  /** Rows that hang below the floor line, a front shoe next to a seat */
  hang: number;
  /** How far above the floor the drawing is meant to be shown */
  lift: number;
  /** A thing, not a body, so none of the rules for a drawing apply */
  prop?: true;
}

export type Cast = Record<string, Record<string, Drawing>>;

/** `cast.json`: what the studio has to know about a cast and cannot measure */
export interface Manifest {
  people: string[];
  rooms: string[];
  /** Between the eyes in the guard drawing (`k1`), in its own pixels */
  eyes: Record<string, [x: number, y: number]>;
  /** People on a chair: their feet do not carry them */
  seated: string[];
  /**
   * The row of a sitting drawing where the floor should be, `"<who> <drawing>": y`
   * in its own pixels, set by eye. Copied from the atlas it would check nothing
   */
  seats?: Record<string, number>;
  /** Attacks beside the usual one, by the names `engine.js` knows them under. Only some people may have one */
  attacks?: string[];
  /** Drawings of things, by name, whoever they belong to: a paper plane, a plan */
  props?: string[];
  /** The drawing the others are compared with, `k1` unless named */
  guard?: string;
  /**
   * For art kept as one file per drawing, `<who>-<drawing>.png`, instead of an
   * atlas. The folder is relative to `cast.json`
   */
  files?: { folder: string; drawings: string[] };
  /** Findings that are meant to be so: `"<who> <drawing> <rule>": "<reason>"` */
  exceptions: Record<string, string>;
}

/** A drawing's place in its sheet, then its anchors; the studio reads only the named ones */
type AtlasEntry = number[];
export type Atlas = Record<string, Record<string, AtlasEntry>>;

/** The column that stands where the player puts the person */
export const ANCHOR = 4;
const HANG = 11;
const LIFT = 13;

export interface ArtSet {
  dir: string;
  manifest: Manifest;
  atlas: Atlas;
  cast: Cast;
}

export const guardOf = ({ guard = 'k1' }: Pick<Manifest, 'guard'>) => guard;

/** Things every set may have without naming them */
const PROPS = ['roll', 'chair', 'blink', 'hand', 'stamp'];

export function markProps(manifest: Manifest, cast: Cast) {
  const { props = [] } = manifest;
  const drawings = Object.values(cast).flatMap(person => Object.values(person));
  // A wrong name would skip nothing, or everybody's guard, in silence
  for (const name of props) {
    if (name === guardOf(manifest))
      throw new Error(
        `cast.json calls "${name}" a prop, but it is the guard drawing`,
      );
    if (!drawings.some(({ key }) => key === name))
      throw new Error(`cast.json calls "${name}" a prop, which is no drawing`);
  }
  for (const drawing of drawings)
    if (PROPS.includes(drawing.key) || props.includes(drawing.key))
      drawing.prop = true;
}

const readPixels = (file: string) =>
  sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

const loadFiles = async (
  dir: string,
  people: string[],
  { folder, drawings }: NonNullable<Manifest['files']>,
): Promise<Cast> => {
  const cast: Cast = {};
  for (const who of people) {
    cast[who] = {};
    for (const key of drawings) {
      const { data, info } = await readPixels(
        join(dir, folder, `${who}-${key}.png`),
      );
      const { width, height } = info;
      cast[who][key] = {
        who,
        key,
        width,
        height,
        pixels: data,
        hang: 0,
        lift: 0,
      };
    }
  }
  return cast;
};

const readJson = <T>(file: string) =>
  JSON.parse(readFileSync(file, 'utf8')) as T;

export async function loadSet(dir: string): Promise<ArtSet> {
  const manifest = readJson<Manifest>(join(dir, 'cast.json'));
  if (manifest.files) {
    const cast = await loadFiles(dir, manifest.people, manifest.files);
    checkSeats(manifest, cast);
    markProps(manifest, cast);
    return { dir, manifest, atlas: {}, cast };
  }
  const atlas = readJson<Atlas>(join(dir, 'atlas.json'));
  const cast: Cast = {};

  for (const who of manifest.people) {
    const { data, info } = await readPixels(join(dir, `atlas-${who}.png`));
    cast[who] = {};
    for (const [key, entry] of Object.entries(atlas[who])) {
      const [left, top, width, height] = entry;
      const pixels = Buffer.alloc(width * height * 4);
      for (let y = 0; y < height; y++) {
        const from = ((top + y) * info.width + left) * 4;
        data.copy(pixels, y * width * 4, from, from + width * 4);
      }
      cast[who][key] = {
        who,
        key,
        width,
        height,
        pixels,
        hang: entry[HANG] ?? 0,
        lift: entry[LIFT] ?? 0,
      };
    }
  }
  checkSeats(manifest, cast);
  markProps(manifest, cast);
  return { dir, manifest, atlas, cast };
}

/** A mark that fits no drawing would otherwise be ignored in silence */
export function checkSeats({ seats = {} }: Manifest, cast: Cast) {
  for (const [id, row] of Object.entries(seats)) {
    const [who, key] = id.split(' ');
    const drawing = cast[who]?.[key];
    if (!drawing)
      throw new Error(`cast.json marks a seat in "${id}", which is no drawing`);
    if (!Number.isInteger(row) || row < 0 || row >= drawing.height)
      throw new Error(
        `cast.json marks row ${row} in "${id}", which has rows 0 to ${drawing.height - 1}`,
      );
  }
}

const dataUrl = (file: string) =>
  `data:image/png;base64,${readFileSync(file).toString('base64')}`;

/** Every picture the set's player draws from, under the names it expects */
export const pictures = ({ dir, manifest }: ArtSet): Record<string, string> =>
  Object.fromEntries([
    ...manifest.people.map(who => [
      who,
      dataUrl(join(dir, `atlas-${who}.png`)),
    ]),
    ...manifest.rooms.map(room => [
      `room-${room}`,
      dataUrl(join(dir, `stage-${room}.png`)),
    ]),
  ]);

const PLAYER = 'engine.js';
/** Without a player only the drawings can be judged */
export const hasPlayer = ({ dir }: ArtSet) => existsSync(join(dir, PLAYER));

export const playerScript = (set: ArtSet) => {
  if (!hasPlayer(set))
    throw new Error(
      `${set.dir} has no ${PLAYER}, so there are no moves to play`,
    );
  return readFileSync(join(set.dir, PLAYER), 'utf8');
};
