/** The name of an icon in `ICONS` */
export type IconName =
  | 'soundOn'
  | 'soundOff'
  | 'back'
  | 'pause'
  | 'fullscreen'
  | 'exitFullscreen'
  | 'undo'
  | 'redo'
  | 'notes'
  | 'hint'
  | 'list'
  | 'file'
  | 'more'
  | 'person'
  | 'cross';

/**
 * The icons as data, pixel for pixel (`PixelIcon` draws them at `DOT`),
 * in the primary colour so they are found on the dark ground: an ink
 * outline (`K`), lit on top (`Y`), the face (`G`), in shade below (`O`).
 * The speaker has two waves beside it (`W`), or a red cross (`X`) over its
 * lower corner when the sound is off, outlined in ink so it stands out from
 * the gold. Undo and redo are a hooked arrow, each the other's mirror;
 * notes a pencil, hint a bulb, list a page of lines, for an `ActionBar`;
 * file a form with its corner folded and a red stamp (`X`) on it, filed;
 * more three dots, for the menu of what the bar has no room for.
 */
export const ICONS = {
  person: [
    '....KKKKK....',
    '...KYYYYYK...',
    '...KYGGGYK...',
    '...KGGGGGK...',
    '...KGGGOGK...',
    '....KOOOK....',
    '..KKKKKKKKK..',
    '.KYYYYYYYYYK.',
    'KYGGGGGGGGGOK',
    'KGGGGGGGGGGOK',
    'KGGGGGGGGGOOK',
    'KOOOOOOOOOOOK',
    '.KKKKKKKKKKK.',
  ],
  cross: [
    '.KK.......KK.',
    'KYYK.....KYYK',
    'KGGYK...KYGGK',
    '.KGGYK.KYGGK.',
    '..KGGYKYGGK..',
    '...KGGGGGK...',
    '....KGGGK....',
    '...KGGGGGK...',
    '..KGGOKOGGK..',
    '.KGGOK.KOGGK.',
    'KGGOK...KOGGK',
    'KOOK.....KOOK',
    '.KK.......KK.',
  ],
  soundOn: [
    '.........K......',
    '........KK...W..',
    '.......KYK....W.',
    '......KYYK.W...W',
    'KKKKKKYYGK..W..W',
    'KYYYYKYGGK..W..W',
    'KGGGGKGGGK..W..W',
    'KOOOOKGOOK..W..W',
    'KKKKKKOOOK..W..W',
    '......KOOK.W...W',
    '.......KOK....W.',
    '........KK...W..',
    '.........K......',
  ],
  soundOff: [
    '.........K......',
    '........KK......',
    '.......KYK......',
    '......KYYK......',
    'KKKKKKYYGK......',
    'KYYYYKYGGK......',
    'KGGGGKGGGKK..KK.',
    'KOOOOKGOKXXKKXXK',
    'KKKKKKOOOKXXXXK.',
    '......KOOKKXXK..',
    '.......KOKXXXXK.',
    '........KXXKKXXK',
    '.........KK..KK.',
  ],
  back: [
    '.....K.......',
    '....KYK......',
    '...KYGK......',
    '..KYGGKKKKKK.',
    '.KYGGGYYYYYYK',
    'KGGGGGGGGGGGK',
    '.KOGGGOOOOOOK',
    '..KOGGKKKKKK.',
    '...KOGK......',
    '....KOK......',
    '.....K.......',
  ],
  pause: [
    'KKKK..KKKK',
    'KYYK..KYYK',
    'KGGK..KGGK',
    'KGGK..KGGK',
    'KGGK..KGGK',
    'KGGK..KGGK',
    'KGGK..KGGK',
    'KGGK..KGGK',
    'KGGK..KGGK',
    'KOOK..KOOK',
    'KKKK..KKKK',
  ],
  fullscreen: [
    'KKKKK...KKKKK',
    'KYYYK...KYYYK',
    'KYKKK...KKKYK',
    'KYK.......KYK',
    'KKK.......KKK',
    '.............',
    '.............',
    '.............',
    'KKK.......KKK',
    'KGK.......KGK',
    'KGKKK...KKKGK',
    'KOOOK...KOOOK',
    'KKKKK...KKKKK',
  ],
  exitFullscreen: [
    '..KYK...KYK..',
    '..KYK...KYK..',
    'KKKYK...KYKKK',
    'YYYYK...KYYYY',
    'KKKKK...KKKKK',
    '.............',
    '.............',
    '.............',
    'KKKKK...KKKKK',
    'GGGGK...KGGGG',
    'KKKGK...KGKKK',
    '..KOK...KOK..',
    '..KOK...KOK..',
  ],
  undo: [
    '.....K.......',
    '....KYK......',
    '...KYGK......',
    '..KYGGKKKKK..',
    '.KYGGGYYYYYK.',
    'KGGGGGGGGGGGK',
    '.KOGGGOOOOGGK',
    '..KOGGKKKKGOK',
    '...KOGK..KGOK',
    '....KOK..KGOK',
    '.....K...KKKK',
  ],
  redo: [
    '.......K.....',
    '......KYK....',
    '......KGYK...',
    '..KKKKKGGYK..',
    '.KYYYYYGGGYK.',
    'KGGGGGGGGGGGK',
    'KGGOOOOGGGOK.',
    'KGOKKKKGGOK..',
    'KGOK..KGOK...',
    'KGOK..KOK....',
    'KKKK...K.....',
  ],
  notes: [
    '........KK.',
    '.......KYYK',
    '......KYGGK',
    '.....KYGGOK',
    '....KYGGOK.',
    '...KYGGOK..',
    '..KYGGOK...',
    '.KWYGOK....',
    '.KWWOK.....',
    'KKKKK......',
  ],
  hint: [
    '..KKKKK..',
    '.KYYYYYK.',
    'KYYGGGGGK',
    'KYGGGGGGK',
    'KYGGGGGOK',
    'KGGGGGGOK',
    '.KGGGGOK.',
    '..KGGOK..',
    '..KKKKK..',
    '..KOOOK..',
    '..KKKKK..',
  ],
  list: [
    'KKK.KKKKKKKKK',
    'KYK.KYYYYYYYK',
    'KKK.KKKKKKKKK',
    '.............',
    'KKK.KKKKKKKKK',
    'KGK.KGGGGGGGK',
    'KKK.KKKKKKKKK',
    '.............',
    'KKK.KKKKKKKKK',
    'KOK.KOOOOOOOK',
    'KKK.KKKKKKKKK',
  ],
  file: [
    'KKKKKKKK...',
    'KYYYYYYKK..',
    'KYGGGGGOOK.',
    'KYGGGGGGOOK',
    'KYGKKKKKGOK',
    'KYGGGGGGGOK',
    'KYGKKKKGGOK',
    'KYGGGGGGGOK',
    'KYGGXXXXGOK',
    'KYGGXXXXGOK',
    'KOOOOOOOOOK',
    'KKKKKKKKKKK',
  ],
  more: [
    'KKKK.KKKK.KKKK',
    'KYYK.KYYK.KYYK',
    'KGGK.KGGK.KGGK',
    'KKKK.KKKK.KKKK',
  ],
} as const satisfies Record<IconName, readonly string[]>;

export const ICON_COLOURS: Record<string, string> = {
  K: 'var(--bui-ground)',
  Y: 'var(--bui-primary-light)',
  G: 'var(--bui-primary)',
  O: 'var(--bui-primary-shade)',
  W: 'var(--bui-primary-light)',
  X: 'var(--bui-danger)',
};
