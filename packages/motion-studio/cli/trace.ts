import { type ArtSet, pictures } from './art-set';
import { withPlayer } from './browser';
import type { Fighter } from './player';
import { GESTURES, LEAD_IN } from './player';

export interface Picture {
  sides: [Fighter, Fighter];
  frozen: boolean;
}

export interface Move {
  left: string;
  right: string;
  /** `attack` or a gesture, always by the left one */
  name: string;
  pictures: Picture[];
}

/** Plays every attack against everyone and every gesture in the set's own player, and writes down each picture */
export const trace = (set: ArtSet): Promise<Move[]> =>
  withPlayer(set, page =>
    page.evaluate(
      async ({ sources, atlas, people, room, gestures, leadIn }) => {
        const images: Record<string, HTMLImageElement> = {};
        for (const [name, source] of Object.entries(sources)) {
          const image = new Image();
          image.src = source;
          await image.decode();
          images[name] = image;
        }
        const player = makeDuel(images, atlas, false);
        const moves: Move[] = [];
        const record = (left: string, right: string, name: string) => {
          player.cast(left, right);
          player.pick(room);
          for (let i = 0; i < leadIn; i++) player.tick();
          if (name === 'attack') player.attack(0);
          else player.act(0, name);
          const pictures: Picture[] = [];
          for (let i = 0; i < 1200; i++) {
            player.tick();
            const { L, R, stop } = player.state();
            const place = ({ f, x, y, sink }: Fighter) => ({ f, x, y, sink });
            pictures.push({ sides: [place(L), place(R)], frozen: stop >= 1 });
            if (i > 5 && player.free()) break;
          }
          moves.push({ left, right, name, pictures });
        };
        people.forEach((left, i) => {
          for (const right of people)
            if (right !== left) record(left, right, 'attack');
          for (const gesture of gestures)
            record(left, people[(i + 1) % people.length], gesture);
        });
        return moves;
      },
      {
        sources: pictures(set),
        atlas: set.atlas,
        people: set.manifest.people,
        room: set.manifest.rooms[0],
        gestures: [...GESTURES],
        leadIn: LEAD_IN,
      },
    ),
  );
