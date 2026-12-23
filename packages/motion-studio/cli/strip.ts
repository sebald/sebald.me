import sharp from 'sharp';

import { type ArtSet, loadSet, pictures } from './art-set';
import { withPlayer } from './browser';
import { GESTURES, LEAD_IN } from './player';

export interface Shot {
  left: string;
  right: string;
  name: string;
  times: number[];
  room: string;
}

/** `jo:bo:win:2,12,26` or `jo:bo:attack:0,30:meeting` */
export function parseShot(text: string, { manifest }: ArtSet): Shot {
  const [left, right, name, list = '', room = manifest.rooms[0]] =
    text.split(':');
  const times = list.split(',').map(Number);
  if (
    !manifest.people.includes(left) ||
    !manifest.people.includes(right) ||
    !manifest.rooms.includes(room) ||
    !name ||
    !list ||
    times.some(time => !Number.isInteger(time) || time < 0)
  )
    throw new Error(
      `"${text}" is no move: write <who>:<against>:<attack or gesture>:<picture,picture,...>[:<room>]`,
    );
  return { left, right, name, times, room };
}

/** The pictures the player really draws at these moments, one row of PNGs for each move */
export async function playShots(set: ArtSet, shots: Shot[]) {
  const rows = await withPlayer(set, page =>
    page.evaluate(
      async ({ sources, atlas, shots, leadIn, gestures }) => {
        const images: Record<string, HTMLImageElement> = {};
        for (const [name, source] of Object.entries(sources)) {
          const image = new Image();
          image.src = source;
          await image.decode();
          images[name] = image;
        }
        const player = makeDuel(images, atlas, false);
        return shots.map(({ left, right, name, times, room }) => {
          player.cast(left, right);
          player.pick(room);
          for (let i = 0; i < leadIn; i++) player.tick();
          if (gestures.includes(name)) player.act(0, name);
          else player.attack(0, name === 'attack' ? undefined : name);
          const row: string[] = [];
          for (let i = 0; i <= Math.max(...times); i++) {
            if (times.includes(i)) {
              player.render();
              row.push(player.buf.toDataURL().split(',')[1]);
            }
            player.tick();
          }
          return row;
        });
      },
      {
        sources: pictures(set),
        atlas: set.atlas,
        shots,
        leadIn: LEAD_IN,
        gestures: [...GESTURES] as string[],
      },
    ),
  );
  return rows.map(row => row.map(data => Buffer.from(data, 'base64')));
}

const MARGIN = 6;

export async function strip(dir: string, out: string, moves: string[]) {
  const set = await loadSet(dir);
  const images = await playShots(
    set,
    moves.map(move => parseShot(move, set)),
  );
  const { width, height } = await sharp(images[0][0]).metadata();
  await sharp({
    create: {
      width: Math.max(...images.map(row => row.length)) * (width + MARGIN),
      height: images.length * (height + MARGIN),
      channels: 3,
      background: '#fff',
    },
  })
    .composite(
      images.flatMap((row, y) =>
        row.map((input, x) => ({
          input,
          left: x * (width + MARGIN),
          top: y * (height + MARGIN),
        })),
      ),
    )
    .png()
    .toFile(out);
}
