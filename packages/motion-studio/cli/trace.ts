import { type ArtSet, pictures } from './art-set';
import { withPlayer } from './browser';
import type { Fighter } from './player';
import { GESTURES, LEAD_IN } from './player';

/** Where someone is, and whether the stage's edge hides them */
export interface Place extends Pick<Fighter, 'f' | 'x' | 'y' | 'sink'> {
  off?: true;
  /** The stage's column under them, if the player tells where they count from */
  at?: number;
}

export interface Picture {
  sides: [Place, Place];
  frozen: boolean;
}

export interface Move {
  left: string;
  right: string;
  /** `attack`, another attack's name or a gesture, always by the left one */
  name: string;
  pictures: Picture[];
}

/** Pictures after which a move that never ends is cut off */
export const LONGEST = 3000;
/** Further out, or deeper in a hole, than half a body */
const OFF_STAGE = 60;

/** Plays every attack against everyone and every gesture in the set's own player, and writes down each picture */
export const trace = (set: ArtSet): Promise<Move[]> =>
  withPlayer(set, page =>
    page.evaluate(
      async ({
        sources,
        atlas,
        people,
        room,
        gestures,
        attacks,
        leadIn,
        longest,
        offStage,
      }) => {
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
          if (gestures.includes(name)) player.act(0, name);
          else player.attack(0, name === 'attack' ? undefined : name);
          const pictures: Picture[] = [];
          for (let i = 0; i < longest; i++) {
            player.tick();
            const { L, R, stop } = player.state();
            const place = ({ f, x, y, sink, base, dir }: Fighter): Place => {
              const at = base === undefined ? undefined : base + x * (dir ?? 1);
              const off =
                y < -offStage ||
                (at !== undefined &&
                  (at < -offStage || at > player.buf.width + offStage));
              return { f, x, y, sink, at, ...(off && { off }) };
            };
            pictures.push({ sides: [place(L), place(R)], frozen: stop >= 1 });
            if (i > 5 && player.free()) break;
          }
          moves.push({ left, right, name, pictures });
        };
        people.forEach((left, i) => {
          for (const right of people)
            if (right !== left) record(left, right, 'attack');
          for (const attack of attacks)
            if (player.has?.(left, attack))
              for (const right of people)
                if (right !== left) record(left, right, attack);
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
        gestures: [...GESTURES] as string[],
        attacks: set.manifest.attacks ?? [],
        leadIn: LEAD_IN,
        longest: LONGEST,
        offStage: OFF_STAGE,
      },
    ),
  );
