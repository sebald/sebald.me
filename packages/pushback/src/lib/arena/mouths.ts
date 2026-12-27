import type { ArenaId, DrawingId } from './cast';

export type Mouth = 'open' | 'half' | 'shut';

/** A run of pixels in a drawing: its row, its first column, a letter a pixel */
type Run = readonly [y: number, x: number, pixels: string];

type Mouths = Partial<Record<Mouth, readonly Run[]>>;

interface Lips {
  /** From the person's own face */
  colours: Readonly<Record<string, string>>;
  k2: Mouths;
  k3?: Mouths;
}

/**
 * The mouths a drawing doesn't have, painted over it while somebody
 * speaks. One that is missing is the drawing's own. Nadia has a hand over
 * hers in `k3`, so she has none there.
 */
export const LIPS: Record<ArenaId, Lips> = {
  'pm-jo': {
    colours: {
      a: '#a5572f',
      b: '#8b4625',
      c: '#7a3220',
      e: '#873922',
      f: '#6c2a1d',
      g: '#eeede6',
      j: '#501b1b',
    },
    k2: {
      half: [
        [26, 49, 'aaa'],
        [27, 47, 'aeeeeec'],
        [28, 47, 'affjjjc'],
        [29, 47, 'aaeeea'],
      ],
      shut: [
        [26, 49, 'aaa'],
        [27, 47, 'aaaaaac'],
        [28, 47, 'afffffc'],
        [29, 47, 'aaaeea'],
      ],
    },
    k3: {
      open: [
        [27, 19, 'bfgggfc'],
        [28, 19, 'ajjjjja'],
        [29, 20, 'aeeeaa'],
      ],
    },
  },
  'pm-piet': {
    colours: {
      a: '#faba97',
      d: '#92443a',
      e: '#c47660',
      k: '#e68f73',
      l: '#572b1d',
      s: '#7a332f',
    },
    k2: {
      half: [
        [31, 34, 'asdddddsaa'],
        [32, 35, 'aeeeeaaa'],
      ],
      shut: [
        [29, 34, 'eeeeeeeee'],
        [30, 33, 'aaaaaaaaa'],
        [31, 34, 'aaaeeeeaaa'],
        [32, 35, 'aaaaaaaa'],
      ],
    },
    k3: {
      open: [
        [29, 55, 'kllllllk'],
        [30, 56, 'sddddds'],
        [31, 57, 'kkkkk'],
      ],
    },
  },
  'pm-nadia': {
    colours: {
      a: '#d78e5e',
      b: '#c87b54',
      c: '#db9e6e',
      d: '#bb6e4d',
      f: '#85382c',
      g: '#8d4433',
      h: '#a3553d',
      k: '#602a28',
    },
    k2: {
      half: [
        [26, 25, 'ccccch'],
        [27, 25, 'fffgghb'],
        [28, 25, 'chkkkhc'],
        [29, 27, 'hhh'],
      ],
      shut: [
        [26, 25, 'cccccc'],
        [27, 25, 'fccccch'],
        [28, 25, 'chfffhc'],
        [29, 27, 'add'],
      ],
    },
  },
  'dev-sam': {
    colours: {
      a: '#f8af6d',
      d: '#73291e',
      g: '#8b3825',
      h: '#bf272c',
      i: '#7a1929',
      k: '#c56a40',
      l: '#d02f2f',
      m: '#d58151',
    },
    k2: {
      half: [
        [25, 47, 'ggggg'],
        [26, 46, 'ghhiid'],
        [27, 46, 'akkkma'],
      ],
      shut: [
        [25, 47, 'aaaaa'],
        [26, 46, 'aggggd'],
        [27, 46, 'aakkka'],
      ],
    },
    k3: {
      open: [
        [26, 79, 'ghhhhd'],
        [27, 80, 'kllld'],
        [28, 80, 'akkka'],
      ],
    },
  },
  'dev-lena': {
    colours: {
      a: '#fdc59f',
      c: '#df8869',
      e: '#b7634e',
      g: '#a9513f',
      h: '#61181a',
      i: '#e6e7e8',
      j: '#732522',
      k: '#882f28',
    },
    k2: {
      half: [
        [26, 43, 'ekkkkj'],
        [27, 42, 'aehhhhe'],
        [28, 42, 'aagggea'],
        [29, 43, 'aaeaa'],
      ],
      shut: [
        [25, 44, 'aaaa'],
        [26, 43, 'aaaaaa'],
        [27, 42, 'aekkkke'],
        [28, 42, 'aaaaaaa'],
        [29, 43, 'aeeea'],
      ],
    },
    k3: {
      open: [
        [24, 39, 'a'],
        [25, 37, 'kiih'],
        [26, 37, 'khhk'],
        [27, 37, 'ceec'],
      ],
    },
  },
  'dev-bo': {
    colours: {
      a: '#fdbd8d',
      b: '#92918b',
      f: '#707070',
      m: '#4f1f1c',
      u: '#a35026',
      x: '#d87c56',
      y: '#a6542c',
    },
    k2: {
      half: [
        [36, 41, 'baaaaaaaaab'],
        [37, 41, 'bbbbbbbbbbb'],
        [38, 42, 'bbbbbbbbbb'],
        [39, 43, 'bb'],
      ],
      shut: [
        [33, 45, 'ffffff'],
        [34, 43, 'fyxxxxyfb'],
        [35, 42, 'yaaaaaaaay'],
        [36, 41, 'aabffffbbaa'],
        [37, 41, 'bbbbbbbbbbb'],
        [38, 42, 'bbbbbbbbbb'],
        [39, 43, 'bb'],
      ],
    },
    k3: {
      open: [
        [48, 26, 'xmmmmmmmx'],
        [49, 26, 'amuuuuuma'],
        [50, 27, 'aaaaaaa'],
      ],
    },
  },
  'designer-ines': {
    colours: {
      c: '#f0a975',
      e: '#a25546',
      g: '#7b383c',
      j: '#722930',
      o: '#cd6f52',
    },
    k2: {
      half: [
        [29, 35, 'ccccccc'],
        [30, 35, 'eggggge'],
        [31, 35, 'ceeeejc'],
        [32, 36, 'coooc'],
      ],
      shut: [
        [29, 35, 'ccccccc'],
        [30, 35, 'cegggec'],
        [31, 35, 'ccooocc'],
        [32, 36, 'ccccc'],
      ],
    },
    k3: {
      open: [
        [30, 37, 'gjjj'],
        [31, 37, 'gjjj'],
        [32, 37, 'ceee'],
      ],
    },
  },
  'designer-theo': {
    colours: {
      a: '#ae5f35',
      c: '#8b432b',
      d: '#682b1f',
      e: '#5f2e23',
      f: '#a95f37',
      g: '#4e201b',
      i: '#fdfbf2',
      k: '#491f1c',
    },
    k2: {
      half: [
        [31, 49, 'gkkkkg'],
        [32, 48, 'aggggga'],
        [33, 48, 'aafffaa'],
      ],
      shut: [
        [30, 50, 'ccccaa'],
        [31, 49, 'eeeeea'],
        [32, 48, 'aaaaaaa'],
        [33, 48, 'aaccaaa'],
      ],
    },
    k3: {
      open: [
        [31, 26, 'diiiid'],
        [32, 26, 'adggda'],
        [33, 27, 'accc'],
      ],
    },
  },
  'designer-kim': {
    colours: {
      a: '#cd8657',
      b: '#501d1c',
      c: '#a85537',
      d: '#803b2b',
      g: '#e3e5e2',
      h: '#682923',
    },
    k2: {
      half: [
        [17, 30, 'hbbbh'],
        [18, 30, 'dbbbb'],
        [19, 30, 'acccc'],
        [20, 31, 'aaa'],
      ],
      shut: [
        [16, 31, 'aaaa'],
        [17, 30, 'aaaaa'],
        [18, 30, 'dhbbd'],
        [19, 30, 'acccc'],
        [20, 31, 'aaa'],
      ],
    },
    k3: {
      open: [
        [21, 31, 'dggc'],
        [22, 31, 'bbbb'],
        [23, 31, 'acch'],
      ],
    },
  },
  boss: {
    colours: {
      a: '#fbb88c',
      b: '#da8362',
      c: '#e08966',
      e: '#74322b',
      g: '#642420',
      j: '#68233a',
    },
    k2: {
      half: [
        [26, 34, 'aaaaaaa'],
        [27, 32, 'beeeeeeea'],
        [28, 32, 'begjjjjge'],
        [29, 33, 'acccccca'],
      ],
      shut: [
        [26, 34, 'aaaaaaa'],
        [27, 32, 'aaaaaaaaa'],
        [28, 32, 'beeeeeeeb'],
        [29, 33, 'aaccccaa'],
      ],
    },
    k3: {
      shut: [
        [26, 33, 'aaaaaaa'],
        [27, 32, 'aaaaaaaa'],
        [28, 32, 'bgggggga'],
        [29, 32, 'aaccccaa'],
      ],
    },
  },
};

export const mouthOf = (
  who: ArenaId,
  drawing: DrawingId,
  mouth: Mouth,
): readonly Run[] =>
  drawing === 'k2' || drawing === 'k3'
    ? (LIPS[who][drawing]?.[mouth] ?? [])
    : [];
