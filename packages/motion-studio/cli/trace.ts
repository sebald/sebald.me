import { type ArtSet, pictures } from './art-set';
import { withPlayer } from './browser';
import { TOO_LONG } from './flow';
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
  /** Something beside the two bodies moved, a prop or an effect. Only looked for while someone holds still for long */
  stir?: true;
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
/** While someone holds still, the stage is compared with itself every so many pictures */
const LOOK_EVERY = 10;
/** Columns to each side of a person that count as the body, so a breath is no movement */
const BODY = 50;
/** Pixels that have to change */
const STIR = 8;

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
        lookEvery,
        body,
        stirred,
        tooLong,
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
        const { width, height } = player.buf;
        const copy = new OffscreenCanvas(width, height).getContext('2d', {
          willReadFrequently: true,
        })!;
        const look = () => {
          player.render();
          copy.clearRect(0, 0, width, height);
          copy.drawImage(player.buf, 0, 0);
          return new Uint32Array(
            copy.getImageData(0, 0, width, height).data.buffer,
          );
        };
        const differs = (a: Uint32Array, b: Uint32Array, bodies: number[]) => {
          let changed = 0;
          for (let x = 0; x < width; x++) {
            if (bodies.some(at => Math.abs(x - at) <= body)) continue;
            for (let i = x; i < a.length; i += width)
              if (a[i] !== b[i] && ++changed > stirred) return true;
          }
          return false;
        };
        const play = (
          { left, right, name }: Omit<Move, 'pictures'>,
          each: (picture: Picture, i: number) => void,
        ) => {
          player.cast(left, right);
          player.pick(room);
          for (let i = 0; i < leadIn; i++) player.tick();
          if (gestures.includes(name)) player.act(0, name);
          else player.attack(0, name === 'attack' ? undefined : name);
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
            each({ sides: [place(L), place(R)], frozen: stop >= 1 }, i);
            if (i > 5 && player.free()) break;
          }
        };
        const same = (a: Place, b: Place) =>
          a.f === b.f && a.x === b.x && a.y === b.y && a.sink === b.sink;
        /** The pictures in which someone holds still for so long that it matters what else moves */
        const heldIn = (pictures: Picture[]) => {
          const held = new Set<number>();
          for (const side of [0, 1])
            for (let from = 0, i = 1; i <= pictures.length; i++) {
              const first = pictures[from].sides[side];
              if (i < pictures.length && same(pictures[i].sides[side], first))
                continue;
              if (i - from >= tooLong)
                for (let k = from; k < i; k++) held.add(k);
              from = i;
            }
          return held;
        };
        const record = (left: string, right: string, name: string) => {
          const pictures: Picture[] = [];
          play({ left, right, name }, picture => pictures.push(picture));
          moves.push({ left, right, name, pictures });
        };
        // Drawing can change a move (Pushback's cards end when they are drawn),
        // and it is slow, so it happens in a second go and only where needed
        const lookAround = (move: Move) => {
          const held = heldIn(move.pictures);
          if (held.size === 0) return;
          let seen: Uint32Array | undefined;
          play(move, ({ sides }, i) => {
            const known = move.pictures[i];
            const bodies = sides.flatMap(({ at }) => at ?? []);
            // Without knowing where the bodies are, a breath would count
            if (
              !held.has(i) ||
              bodies.length < 2 ||
              !sides.every((place, side) => same(place, known.sides[side]))
            )
              seen = undefined;
            else if (!seen || i % lookEvery === 0) {
              const now = look();
              if (seen && differs(seen, now, bodies)) known.stir = true;
              seen = now;
            }
          });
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
        moves.forEach(lookAround);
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
        lookEvery: LOOK_EVERY,
        body: BODY,
        stirred: STIR,
        tooLong: TOO_LONG,
      },
    ),
  );
