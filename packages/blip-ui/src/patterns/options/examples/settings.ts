/** A volume, low to high: a range, which stops at its ends */
const VOLUME = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
const SWITCH = ['Off', 'On'];

export interface Setting {
  name: string;
  label: string;
  values: readonly string[];
  /** What a new player has, which Defaults puts back */
  initial: string;
  range?: boolean;
  description?: string;
}

/**
 * A game's options by kind, three to a kind: what fits the smallest wide
 * stage (2.25x) in a window with its buttons. A fourth goes in a kind
 */
export const KINDS: { name: string; settings: Setting[] }[] = [
  {
    name: 'Sound',
    settings: [
      {
        name: 'music',
        label: 'Music',
        values: VOLUME,
        initial: '7',
        range: true,
      },
      {
        name: 'effects',
        label: 'Effects',
        values: VOLUME,
        initial: '7',
        range: true,
      },
      {
        name: 'away',
        label: 'Away',
        values: ['Play', 'Mute'],
        initial: 'Mute',
        description: 'When the game is not in front.',
      },
    ],
  },
  {
    name: 'Display',
    settings: [
      {
        name: 'speed',
        label: 'Text',
        values: ['Slow', 'Normal', 'Fast'],
        initial: 'Normal',
      },
      { name: 'shake', label: 'Shake', values: SWITCH, initial: 'On' },
      {
        name: 'flashes',
        label: 'Flashes',
        values: ['Full', 'Fewer'],
        initial: 'Full',
        description: 'Fewer for eyes that flashes hurt.',
      },
    ],
  },
  {
    name: 'Game',
    settings: [
      {
        name: 'mode',
        label: 'Mode',
        values: ['Easy', 'Normal', 'Hard'],
        initial: 'Normal',
      },
      { name: 'hints', label: 'Hints', values: SWITCH, initial: 'On' },
      { name: 'autosave', label: 'Autosave', values: SWITCH, initial: 'On' },
    ],
  },
];

/** Each setting's value as a new player has it */
export const initial = (settings: Setting[]) =>
  Object.fromEntries(settings.map(setting => [setting.name, setting.initial]));
