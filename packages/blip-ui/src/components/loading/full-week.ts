import {
  type LoadingPicture,
  type PlacedShape,
  type Shape,
  boxPath,
} from './picture.ts';

const LEFT = 8;
const TOP = 15;
const WIDTH = 77;
const HEIGHT = 71;
const HEAD = 11;
/** A day's column and an hour's row, with the gap after it */
const DAY = 14;
const HOUR = 9;
const X = LEFT + 4;
const Y = TOP + HEAD + 3;

const DAYS = {
  M: ['#.#', '###', '###', '#.#', '#.#'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  W: ['#.#', '#.#', '###', '###', '#.#'],
  F: ['###', '#..', '##.', '#..', '#..'],
};

type Colour = 'info' | 'neutral' | 'secondary' | 'danger';

/** By day and hour, `days` wide and `hours` high */
type Meeting = readonly [
  day: number,
  hour: number,
  days: number,
  hours: number,
  colour: Colour,
];

const TITLES = [
  [4, 3, 6],
  [6, 4, 3],
  [3, 5, 4],
];

/** As a calendar draws it: a darker edge at its start and bars for its title. `cut` is torn off its top */
const meeting = (
  width: number,
  height: number,
  colour: Colour,
  title: number,
  cut = 0,
): Shape => {
  const words = TITLES[title % 3]!;
  const bars = (height > 14 ? [words, [words[1]!]] : [words]).flatMap(
    (line, i) => {
      let x = 4;
      return line.map(word => {
        const bar = Math.min(word, width - 2 - x);
        const y = 2 + i * 4 - cut;
        const path = bar > 1 && y >= 0 ? boxPath(x, y, bar, 2) : '';
        x += word + 2;
        return path;
      });
    },
  );
  const rest = height - cut;
  return [
    [colour, boxPath(0, 0, width, rest)],
    [
      `${colour}-shade`,
      boxPath(0, 0, 2, rest) + boxPath(2, rest - 1, width - 2, 1),
    ],
    [`${colour}-light`, bars.join('')],
  ];
};

/** How far the page is pushed out at a height, `bulge` at its middle */
const pushed = (y: number, bulge: number) => {
  const down = (y - TOP - HEAD) / (HEIGHT - HEAD);
  return down <= 0 || down >= 1
    ? 0
    : Math.round(bulge * Math.min(1, Math.sin(Math.PI * down) * 1.25));
};

const page = (bulge: number): Shape => {
  const paths: Record<string, string> = {};
  const draw = (colour: string, x: number, y: number, w: number, h: number) =>
    (paths[colour] = (paths[colour] ?? '') + boxPath(x, y, w, h));
  // Rows as wide as each other are one box
  for (let y = 0, end = 0; y < HEIGHT; y = end) {
    const row = (at: number) => {
      const edge = Math.min(at, HEIGHT - 1 - at);
      return pushed(TOP + at, bulge) - Math.max(0, 2 - edge);
    };
    end = y + 1;
    while (end < HEIGHT && row(end) === row(y)) end++;
    const out = row(y);
    draw('ink', LEFT - out, TOP + y, WIDTH + 2 * out, end - y);
    const from = Math.max(HEAD, y);
    const to = Math.min(HEIGHT - 1, end);
    if (to > from)
      draw('paper', LEFT - out + 1, TOP + from, WIDTH + 2 * out - 2, to - from);
  }
  draw('paper-shade', LEFT + 2, TOP + HEIGHT - 4, WIDTH - 4, 3);
  for (let day = 1; day < 5; day++)
    for (let y = Y; y < Y + 6 * HOUR; y += 2)
      draw(
        'paper-shade',
        X + day * DAY - 1 + (day < 3 ? -1 : 1) * pushed(y, bulge),
        y,
        1,
        1,
      );
  return Object.entries(paths);
};

const HEADER: Shape = [
  ['ink', boxPath(0, 0, WIDTH, HEAD)],
  ['neutral', boxPath(1, 1, WIDTH - 2, HEAD - 1)],
  ['neutral-light', boxPath(2, 1, WIDTH - 4, 1)],
  ['neutral-shade', boxPath(1, HEAD - 1, WIDTH - 2, 1)],
  [
    'ink',
    ([...'MTWTF'] as (keyof typeof DAYS)[])
      .flatMap((day, i) =>
        DAYS[day].flatMap((row, y) =>
          [...row].map((dot, x) =>
            dot === '#' ? boxPath(9 + i * DAY + x, 4 + y, 1, 1) : '',
          ),
        ),
      )
      .join(''),
  ],
];

const RINGS: Shape = [
  ['ink', boxPath(17, 0, 4, 7) + boxPath(58, 0, 4, 7)],
  ['neutral-light', boxPath(18, 1, 2, 5) + boxPath(59, 1, 2, 5)],
];

const STRAIN: Shape = [
  [
    'neutral-light',
    boxPath(5, 20, 2, 4) +
      boxPath(2, 13, 2, 4) +
      boxPath(86, 20, 2, 4) +
      boxPath(89, 13, 2, 4),
  ],
];

/** A week half full: three rows with one gap, and what lies on them */
const START: readonly Meeting[] = [
  [0, 5, 2, 1, 'neutral'],
  [3, 5, 2, 1, 'secondary'],
  [0, 4, 1, 1, 'info'],
  [1, 4, 1, 1, 'secondary'],
  [3, 3, 1, 2, 'info'],
  [4, 4, 1, 1, 'neutral'],
  [0, 3, 2, 1, 'neutral'],
  [4, 3, 1, 1, 'secondary'],
  [0, 2, 1, 1, 'info'],
  [3, 2, 2, 1, 'neutral'],
];

/**
 * What falls in, and when it is first seen. The first two come alone, so it is
 * clear what happens; then more and more at once. Each row but the full ones
 * keeps a gap, so none of them had to go
 */
const FALLS: readonly (readonly [at: number, Meeting])[] = [
  [1, [2, 5, 1, 1, 'info']],
  [13, [2, 4, 1, 2, 'secondary']],
  [24, [2, 4, 1, 2, 'secondary']],
  [26, [0, 4, 2, 1, 'neutral']],
  [28, [4, 3, 1, 2, 'info']],
  [30, [2, 3, 2, 1, 'neutral']],
  [31, [0, 3, 1, 1, 'secondary']],
  [33, [0, 2, 2, 1, 'info']],
  [33, [3, 1, 2, 2, 'secondary']],
  [34, [0, 0, 1, 2, 'neutral']],
  [35, [1, 0, 1, 2, 'secondary']],
  [36, [3, 0, 2, 1, 'info']],
];

/** Where a meeting is first seen: its foot an hour above the first one */
const above = (hours: number) => -1 - hours;

/** An hour a picture, as in Tetris: any faster and nobody sees what it is */
const landsAt = (at: number, [, hour, , hours]: Meeting) =>
  at + hour - above(hours);

/** Full rows, two pictures after the last one fell in: black for two, then gone */
const FULL: readonly (readonly [at: number, rows: readonly number[]])[] = [
  [10, [5]],
  [22, [4, 5]],
];

const SQUEEZE = 46;
const TORN = 58;
const BULGE = [1, 3, 7, 5, 7, 6, 7, 7, 7, 7, 7, 7];
/** How far the old page is up, in the last pictures */
const UP = [6, 20, 40, 56];

/** The last one, up to the squeeze: its size and how far its foot is from the page's upper edge */
const TRIES = [
  [27, 17, -10],
  [27, 17, -4],
  [29, 15, 0],
  [27, 17, 0],
  [27, 17, -4],
  [17, 27, -1],
  [19, 25, 0],
  [17, 27, 0],
  [17, 27, 7],
  [18, 26, 17],
] as const;
const FIRST_TRY = 38;

interface Lying {
  meeting: Meeting;
  title: number;
}

const lying = (t: number): Lying[] => {
  let all: Lying[] = START.map((meeting, title) => ({ meeting, title }));
  for (let now = 0; now <= t; now++) {
    FALLS.forEach(([at, meeting], title) => {
      if (landsAt(at, meeting) === now) all.push({ meeting, title });
    });
    const full = FULL.find(([at]) => at + 2 === now)?.[1];
    if (full)
      all = all.flatMap(
        ({ meeting: [day, hour, days, hours, colour], title }) => {
          const left = Array.from({ length: hours }, (_, i) => hour + i).filter(
            row => !full.includes(row),
          );
          const down = full.filter(row => row > left[0]!).length;
          return left.length
            ? [
                {
                  meeting: [day, left[0]! + down, days, left.length, colour],
                  title,
                },
              ]
            : [];
        },
      );
  }
  return all;
};

const at = (t: number): PlacedShape[] => {
  const torn = t >= TORN;
  const bulge = torn ? 0 : (BULGE[t - SQUEEZE] ?? 0);
  const placed: PlacedShape[] = [
    { shape: page(bulge), x: 0, y: 0 },
    { shape: HEADER, x: LEFT, y: TOP, z: 4 },
    {
      shape: RINGS,
      x: LEFT,
      y: TOP - 4 - (bulge > 3 ? 1 + (t % 2) : 0),
      z: 5,
    },
  ];
  const put = (
    { meeting: [day, hour, days, hours, colour], title }: Lying,
    up = 0,
    z = 1,
  ) => {
    const height = hours * HOUR - 1;
    const y = Y + hour * HOUR - up;
    // What is over the page's upper edge is torn off with it
    const cut = up ? Math.max(0, TOP + HEAD - y) : 0;
    if (cut >= height) return;
    const aside = pushed(y + height / 2, bulge);
    placed.push({
      shape: meeting(days * DAY - 1, height, colour, title + day, cut),
      x: X + day * DAY + (day + days <= 2 ? -aside : day > 2 ? aside : 0),
      y: y + cut,
      z,
    });
  };

  if (torn) {
    const up = UP[t - TORN]!;
    const foot = HEIGHT - 4 - HEAD - up;
    START.forEach((meeting, title) => put({ meeting, title }));
    placed.push({
      shape: [
        ['paper', boxPath(0, 0, WIDTH - 2, foot)],
        ['paper-shade', boxPath(0, foot, WIDTH - 2, 1)],
        ['ink', boxPath(0, foot + 1, WIDTH - 2, 1)],
      ],
      x: LEFT + 1,
      y: TOP + HEAD,
      z: 2,
    });
    lying(t).forEach(one => put(one, up, 3));
    const cut = Math.max(0, up - 3);
    if (cut < 26)
      placed.push({
        shape: meeting(13, 26, 'danger', 0, cut),
        x: X + 2 * DAY,
        y: Y - up + cut,
        z: 3,
      });
    return placed;
  }

  lying(t).forEach(one => put(one));
  FALLS.forEach(([from, meeting], title) => {
    if (t < from || t >= landsAt(from, meeting)) return;
    const [day, , days, hours, colour] = meeting;
    const hour = above(hours) + t - from;
    put({ meeting: [day, hour, days, hours, colour], title }, 0, 6);
  });
  for (const [from, rows] of FULL)
    if (t === from || t === from + 1)
      placed.push({
        shape: [['ink', boxPath(0, 0, 5 * DAY - 1, rows.length * HOUR - 1)]],
        x: X,
        y: Y + rows[0]! * HOUR,
        z: 2,
      });

  const middle = X + 2 * DAY + 6;
  const attempt = TRIES[t - FIRST_TRY];
  if (attempt) {
    const [width, height, foot] = attempt;
    placed.push({
      shape: meeting(width, height, 'danger', 0),
      x: middle - (width >> 1),
      y: Y - 1 + foot - height,
      z: 7,
    });
  } else if (t > FIRST_TRY) {
    const wide = pushed(Y + 13, bulge);
    placed.push({
      shape: meeting(13 + 2 * wide, 26, 'danger', 0),
      x: middle - 6 - wide,
      y: Y,
      z: 7,
    });
    if (t < SQUEEZE + 8 && t % 2 === 0)
      placed.push({ shape: STRAIN, x: 0, y: 0, z: 7 });
  }
  return placed;
};

/**
 * Meetings fall into a week. Full rows go, more come than go, and the last one
 * is squeezed in until the calendar bulges. Then the page is torn off, and the
 * next week is as full
 */
export const FULL_WEEK: LoadingPicture = {
  width: 93,
  // Room above for what falls in, and as much below as sets the page a little over the middle
  height: 98,
  length: 62,
  still: SQUEEZE + 4,
  at,
};
