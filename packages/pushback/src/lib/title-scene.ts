/**
 * What moves on the main screen's picture: the rain, the boss pacing in
 * the window, the tired lamp, the red light on the antenna and, on the way
 * to the menu, one stroke of lightning. Told in ticks, 60 a second, on the
 * picture's own pixels; `ui/title-art.tsx` paints it.
 */
export type TitleShape = 'wide' | 'tall';

interface Weather {
  width: number;
  height: number;
  drops: number;
  /** The rows between which a drop meets the ground */
  ground: { from: number; to: number };
}

export const TITLE_PICTURES = {
  wide: { width: 480, height: 321, drops: 64, ground: { from: 284, to: 321 } },
  // Its street ends at row 486, over the words and the bar of controls
  tall: { width: 320, height: 568, drops: 70, ground: { from: 450, to: 486 } },
} as const satisfies Record<TitleShape, Weather>;

/**
 * How many rows the picture held upright moves down on a stage of so many:
 * its street stands over the words and the bar on any phone. A lower stage
 * loses sky, as much as there is over the logo; a higher one gets more,
 * as many rows as are nothing but sky, since it is the picture's mirrored
 */
export const tallShift = (rows: number) =>
  Math.max(-62, Math.min(130, rows - TITLE_PICTURES.tall.height));

/**
 * The lightning's light on the sky, by tick. One flash that dips once and
 * dies away: more than three in a second can harm
 */
const FLASH = [
  ...Array<number>(3).fill(1),
  ...Array<number>(3).fill(0.6),
  ...Array<number>(3).fill(0.85),
  ...Array<number>(3).fill(0.6),
  ...Array<number>(4).fill(0.4),
  ...Array<number>(5).fill(0.2),
];

/** The bolt itself is gone before its light is */
const BOLT_TICKS = 6;

const LAMP_EVERY = 760;
const LAMP_FIRST = 120;
/** The ticks of its round the lamp is out for */
const LAMP_OUT = [
  [0, 3],
  [8, 10],
  [41, 43],
] as const;

const RED_EVERY = 150;
const RED_ON = 105;

const PACE_TICKS = 9;
const PACES = [-5, 0, 5] as const;

const RING_TICKS = 12;
const MOST_RINGS = 14;

interface Drop {
  x: number;
  y: number;
  /** Farther drops are shorter, slower and darker, and leave no ring */
  far: boolean;
  length: number;
  lands: number;
}

interface Ring {
  x: number;
  y: number;
  age: number;
}

/** The same rain every time, so a screen's picture is the same too */
const createRandom = (seed: number) => {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
};

/** `shift`: the rows of sky added over the picture (`tallShift`) */
export const createTitleScene = (shape: TitleShape, shift = 0) => {
  const { width, height, drops, ground }: Weather = TITLE_PICTURES[shape];
  const top = -Math.max(0, shift);
  const random = createRandom(7);
  const landing = () =>
    ground.from + Math.floor(random() * (ground.to - ground.from));

  const rain: Drop[] = Array.from({ length: drops }, () => {
    const far = random() < 0.55;
    return {
      x: random() * (width + 80),
      y: top + random() * (height - top),
      far,
      length: far ? 4 : 7,
      lands: landing(),
    };
  });
  let rings: Ring[] = [];
  let tick = 0;
  let boss = 0;
  let bossTo = 0;
  let bossRests = 200;
  let struck: number | null = null;

  const fall = (drop: Drop) => {
    const speed = drop.far ? 3 : 5;
    drop.y += speed;
    drop.x -= speed / 2;
    if (drop.y - drop.length <= drop.lands) return;
    if (!drop.far && drop.x > 0 && drop.x < width && rings.length < MOST_RINGS)
      rings.push({ x: Math.floor(drop.x), y: drop.lands, age: 0 });
    drop.y = top - random() * 60;
    drop.x = random() * (width + 140);
    drop.lands = landing();
  };

  const pace = () => {
    if (boss !== bossTo) {
      if (tick % PACE_TICKS === 0) boss += Math.sign(bossTo - boss);
    } else if (--bossRests < 0) {
      bossTo = PACES[Math.floor(random() * PACES.length)]!;
      bossRests = 140 + random() * 260;
    }
  };

  return {
    step: () => {
      tick++;
      rings = rings.filter(ring => ++ring.age < RING_TICKS);
      rain.forEach(fall);
      pace();
      if (struck !== null && ++struck >= FLASH.length) struck = null;
    },
    /** Lightning, from its first and brightest tick */
    strike: () => {
      struck = 0;
    },
    calm: () => {
      struck = null;
    },
    look: () => {
      const round = tick % LAMP_EVERY;
      return {
        rain: rain as readonly Readonly<Drop>[],
        rings: rings as readonly Readonly<Ring>[],
        boss,
        flash: struck === null ? 0 : FLASH[struck]!,
        bolt: struck !== null && struck < BOLT_TICKS,
        lampOut:
          struck === null &&
          tick > LAMP_FIRST &&
          LAMP_OUT.some(([from, to]) => round >= from && round < to),
        redOut: struck === null && tick % RED_EVERY >= RED_ON,
      };
    },
  };
};

export type TitleScene = ReturnType<typeof createTitleScene>;
