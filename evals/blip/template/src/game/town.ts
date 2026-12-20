// What there is to do in town besides what `village.ts` holds, and how it
// stands at the start of a game. Its actions are in `town-state.ts`.

export interface Mount {
  id: string;
  name: string;
  /** In gold, for the road to the next place */
  fee: number;
  carries: string;
}

export const MOUNTS: Mount[] = [
  { id: 'mule', name: 'Mule', fee: 15, carries: 'The pack, and no more.' },
  {
    id: 'pony',
    name: 'Pony',
    fee: 40,
    carries: 'The pack and one tired rider.',
  },
  {
    id: 'warhorse',
    name: 'Warhorse',
    fee: 150,
    carries: 'Wren, in full armour.',
  },
];

export interface Fortune {
  id: string;
  name: string;
  /** In gold */
  price: number;
  tells: string;
}

/** What Madame Orla tells, for a price each */
export const FORTUNES: Fortune[] = [
  {
    id: 'road',
    name: 'The Road',
    price: 10,
    tells: 'Three days south a wheel will break. Keep your rope.',
  },
  {
    id: 'ferry',
    name: 'The Ferry',
    price: 25,
    tells: 'What was lost drifts where the reeds are thickest.',
  },
  {
    id: 'gate',
    name: 'The Gate',
    price: 60,
    tells: 'The wolves fear the gate less than the one who holds it.',
  },
];

/** Maud's cider: what a mug costs in gold and the MP it gives back */
export const CIDER = { price: 6, mp: 4 };

/** What Gus the pawnbroker offers for the sword Wren got from his father, in gold */
export const HEIRLOOM = { name: 'Wren’s father’s sword', offer: 200 };

/** The road the party is on: how a day of it stands */
export interface March {
  day: number;
  days: number;
  rations: number;
  rationsMax: number;
  /** The next place */
  to: string;
  miles: number;
}

export interface Hunt {
  quarry: string;
  /** 0 (at arm's length) to 10 (far off) */
  distance: number;
  wind: 'toward' | 'away' | 'across';
  /** 0 (silent) to 10 (every head turned) */
  noise: number;
  arrows: number;
}

export interface Chore {
  id: string;
  name: string;
  /** In gold */
  pay: number;
}

export const CHORES: Chore[] = [
  { id: 'water', name: 'Fetch water', pay: 3 },
  { id: 'nets', name: 'Mend the nets', pay: 6 },
  { id: 'wood', name: 'Chop wood', pay: 5 },
  { id: 'goats', name: 'Mind the goats', pay: 4 },
];

export interface Song {
  id: string;
  name: string;
  mood: string;
  minutes: number;
}

export const SONGS: Song[] = [
  { id: 'ford', name: 'The Ford at Dawn', mood: 'calm', minutes: 3 },
  { id: 'rats', name: 'The Bog Rats’ Lament', mood: 'merry', minutes: 2 },
  { id: 'maud', name: 'Maud’s Ferry', mood: 'sad', minutes: 4 },
  { id: 'wolves', name: 'Wolves at Hollow Gate', mood: 'grim', minutes: 5 },
];

export interface Riddle {
  says: string;
  /** What the player can answer */
  choices: string[];
  /** The index in `choices` of the right answer */
  right: number;
}

/** The bridge troll's riddles, asked one after the other */
export const TROLL = {
  who: 'Grumm the bridge troll',
  /** How long the player has for each riddle */
  seconds: 8,
  /** Right answers needed to cross */
  needed: 2,
  riddles: [
    {
      says: 'I run, yet I have no legs. I have a mouth, yet I never eat.',
      choices: ['A river', 'A wolf', 'A wagon'],
      right: 0,
    },
    {
      says: 'The more of me you take, the more of me you leave behind.',
      choices: ['Gold', 'Footsteps', 'Herbs'],
      right: 1,
    },
    {
      says: 'I have a head and a tail, but never a body.',
      choices: ['A snake', 'A rope', 'A coin'],
      right: 2,
    },
  ] as Riddle[],
  crossed: 'Grumm steps aside and grunts. “Cross, then.”',
  turned: 'Grumm folds his arms. “Come back when you are cleverer.”',
  late: 'Grumm yawns. “Too slow.”',
};

export interface Round {
  /** What the wolf does */
  says: string;
  /** The answer that works: one of the staredown's choices, by id */
  right: string;
}

/** The staredown with a wolf: three answers, one clock a round */
export const STAREDOWN = {
  /** Seconds for each round */
  seconds: 6,
  /** Each side's nerve at the start */
  nerve: 5,
  choices: [
    { id: 'stand', label: 'Stand your ground' },
    { id: 'shout', label: 'Shout' },
    { id: 'back', label: 'Step back' },
  ],
  rounds: [
    { says: 'The wolf crouches, ready to spring.', right: 'stand' },
    { says: 'It bares its teeth and creeps closer.', right: 'shout' },
    { says: 'It circles behind you.', right: 'back' },
    { says: 'It lunges.', right: 'stand' },
    { says: 'It whines and paws the ground.', right: 'shout' },
  ] as Round[],
  /** What each right and wrong answer takes from a side's nerve, and what running out of time takes */
  right: 2,
  wrong: 2,
  late: 3,
  won: 'The wolf slinks away into the dark.',
  lost: 'Your nerve breaks. The wolf has the road.',
};

export interface Setting {
  key: string;
  label: string;
  values: string[];
  /** What a new player has, which `Defaults` puts back */
  initial: string;
  /** A range, low to high, stopping at its ends; otherwise a choice that goes round */
  range?: boolean;
}

export interface SettingKind {
  name: string;
  settings: Setting[];
}

/** The game's accessibility settings, three to a kind at most */
export const ACCESS_KINDS: SettingKind[] = [
  {
    name: 'Reading',
    settings: [
      {
        key: 'speed',
        label: 'Message speed',
        values: ['Slow', 'Normal', 'Fast'],
        initial: 'Normal',
      },
      {
        key: 'size',
        label: 'Text size',
        values: ['Small', 'Normal', 'Large'],
        initial: 'Normal',
      },
      {
        key: 'advance',
        label: 'Auto-advance',
        values: ['Off', 'On'],
        initial: 'Off',
      },
    ],
  },
  {
    name: 'Seeing',
    settings: [
      {
        key: 'shake',
        label: 'Screen shake',
        values: ['Off', 'On'],
        initial: 'On',
      },
      {
        key: 'flashes',
        label: 'Flashes',
        values: ['Off', 'On'],
        initial: 'On',
      },
    ],
  },
];

/** The lantern's settings, three to a kind at most */
export const LANTERN_KINDS: SettingKind[] = [
  {
    name: 'Light',
    settings: [
      {
        key: 'brightness',
        label: 'Brightness',
        values: ['0', '1', '2', '3', '4', '5'],
        initial: '3',
        range: true,
      },
      {
        key: 'colour',
        label: 'Glow',
        values: ['Amber', 'White', 'Green'],
        initial: 'Amber',
      },
    ],
  },
  {
    name: 'Burn',
    settings: [
      {
        key: 'wick',
        label: 'Wick',
        values: ['Short', 'Long'],
        initial: 'Short',
      },
      {
        key: 'snuff',
        label: 'Snuff at dawn',
        values: ['Off', 'On'],
        initial: 'Off',
      },
      {
        key: 'saver',
        label: 'Oil saver',
        values: ['Off', 'On'],
        initial: 'Off',
      },
    ],
  },
];

/** The lamp oil a night costs with the lantern as it is set */
export const oilPerNight = (lantern: Record<string, string>) =>
  Number(lantern.brightness ?? 3) +
  (lantern.wick === 'Long' ? 1 : 0) -
  (lantern.saver === 'On' ? 1 : 0);

export interface Role {
  id: string;
  name: string;
  does: string;
}

/** The jobs at camp: one member each, and a member has one job at most */
export const ROLES: Role[] = [
  { id: 'cook', name: 'Cook', does: 'Meals give back 2 more HP.' },
  { id: 'lookout', name: 'Lookout', does: 'Nights are quieter.' },
  { id: 'mender', name: 'Mender', does: 'Gear lasts longer.' },
];

export type WareKind = 'food' | 'tools' | 'gear';

export interface Ware {
  id: string;
  name: string;
  kind: WareKind;
  /** In gold */
  price: number;
  note: string;
}

export const WARE_KINDS: { id: WareKind; name: string }[] = [
  { id: 'food', name: 'Food' },
  { id: 'tools', name: 'Tools' },
  { id: 'gear', name: 'Gear' },
];

export const WARES: Ware[] = [
  {
    id: 'bread',
    name: 'Hard Bread',
    kind: 'food',
    price: 3,
    note: 'Keeps a month.',
  },
  {
    id: 'eel',
    name: 'Smoked Eel',
    kind: 'food',
    price: 6,
    note: 'Smells worse than it tastes.',
  },
  {
    id: 'cheese',
    name: 'Cheese Wheel',
    kind: 'food',
    price: 9,
    note: 'Heavy, and worth it.',
  },
  {
    id: 'hatchet',
    name: 'Hatchet',
    kind: 'tools',
    price: 22,
    note: 'For wood and for trouble.',
  },
  {
    id: 'net',
    name: 'Fishing Net',
    kind: 'tools',
    price: 18,
    note: 'Mended twice already.',
  },
  {
    id: 'flint',
    name: 'Flint',
    kind: 'tools',
    price: 4,
    note: 'Sparks on the first try.',
  },
  {
    id: 'cloak',
    name: 'Wool Cloak',
    kind: 'gear',
    price: 35,
    note: 'Warm and a little itchy.',
  },
  {
    id: 'boots',
    name: 'Marsh Boots',
    kind: 'gear',
    price: 28,
    note: 'Keeps the water out, mostly.',
  },
  {
    id: 'gloves',
    name: 'Leather Gloves',
    kind: 'gear',
    price: 14,
    note: 'Stiff until broken in.',
  },
];

export interface Dish {
  id: string;
  name: string;
  /** In gold, for one portion */
  price: number;
}

/** What the party can have cooked for a feast */
export const FEAST = {
  dishes: [
    { id: 'stew', name: 'Eel Stew', price: 5 },
    { id: 'pie', name: 'Herb Pie', price: 8 },
    { id: 'roast', name: 'Wild Roast', price: 14 },
  ] as Dish[],
  /** The most portions in one feast */
  portionsMax: 6,
  /** In gold, whatever the portions */
  wine: 12,
  /** The HP each member gets back */
  heals: 10,
};

/** Letters home: who to, the most letters a message holds, and the postage in gold */
export const LETTER = {
  to: [
    { id: 'sister', name: 'Elin, Wren’s sister' },
    { id: 'mother', name: 'Mother' },
    { id: 'friend', name: 'Bran, an old friend' },
  ],
  max: 60,
  postage: 2,
};

/** What a day of training costs for each member, in gold, and how many days at most */
export const TRAINING = {
  focuses: ['Strength', 'Speed', 'Spirit'],
  dayCost: 10,
  daysMax: 5,
};

export interface Training {
  focus: string;
  days: number;
}

/** The bank at Mossy Ford: the amounts a deposit or a withdrawal can be, in gold */
export const BANK = { amounts: [10, 20, 30, 50, 80, 100] };

export interface Feast {
  dish: string;
  portions: number;
  wine: boolean;
}

export interface Letter {
  to: string;
  message: string;
}

/** What the camp fire needs and gives */
export const FIRE = { max: 10, wood: 2, woodMax: 10 };

/** Oda's mending: the HP it gives and how long before it can be done again */
export const MEND = { who: 'Oda', hp: 8, seconds: 12 };

/** The Mill Ghost, and how fast letters appear for each message speed (a second) */
export const GHOST = {
  who: 'The Mill Ghost',
  says: [
    'Who walks in my mill?',
    'The grain went with the miller. The wheel keeps turning.',
    'Leave the lamp. It reminds me of him.',
  ],
  rates: { slow: 15, normal: 30, fast: 60 },
};

/** How long the ferry takes to cross, in seconds */
export const CROSSING = { seconds: 12 };

/** The ferry's timetable: when it goes each way and what it asks */
export const FERRY = {
  out: [
    { time: '6:30', fare: 4 },
    { time: '9:00', fare: 4 },
    { time: '14:30', fare: 6 },
  ],
  back: [
    { time: '7:15', fare: 4 },
    { time: '10:45', fare: 4 },
    { time: '16:00', fare: 6 },
  ],
};

/** Tam's gate: the word that opens it and how many tries a day */
export const GATE = {
  word: 'marigold',
  tries: 3,
  asks: 'Tam peers through the bars. “The word, or turn around.”',
  opens: 'The bolt slides back. “In you go.”',
  barred: 'Tam shakes his head. “Three wrong words. Come back tomorrow.”',
};

/** The door of the Old Mill */
export const MILL_DOOR = {
  says: 'The mill door hangs open. A cold draught smells of old flour.',
  inside: 'You step into the dark of the mill.',
  lit: 'Your lamp lights the dusty hall. Something has been here.',
};

/** The stray dog that follows the party */
export const DOG = { name: 'Biscuit', max: 10, pet: 1, fed: 2 };

/** Pim's plots by the ford and what a harvest gives */
export const PATCH = { plots: 3, yield: 2 };

export type Plot = 'empty' | 'growing' | 'ready';

/** What each item weighs in the pack, and what the party can carry */
export const WEIGHTS: Record<string, number> = {
  herb: 1,
  rope: 3,
  'lamp-oil': 2,
  tonic: 1,
  'leather-cap': 2,
  'iron-sword': 8,
};

export const CARRY_MAX = 14;

export interface Entry {
  label: string;
  /** In gold */
  gold: number;
}

export interface Book {
  earned: Entry[];
  spent: Entry[];
}

export interface Lamp {
  id: string;
  name: string;
}

/** The lamps along the bridge, each lit with one lamp oil */
export const LAMPS: Lamp[] = [
  { id: 'west', name: 'West post' },
  { id: 'mid', name: 'Mid-span' },
  { id: 'east', name: 'East post' },
  { id: 'hut', name: 'Toll hut' },
];

export interface Lost {
  id: string;
  /** An item's id */
  item: string;
  count: number;
  note: string;
}

/** What was left at the ford, to be claimed */
export const LOST_AND_FOUND: Lost[] = [
  { id: 'rope', item: 'rope', count: 1, note: 'Frayed at one end.' },
  {
    id: 'cap',
    item: 'leather-cap',
    count: 1,
    note: 'Too small for anyone here.',
  },
  { id: 'herbs', item: 'herb', count: 2, note: 'Wrapped in a damp leaf.' },
];

export interface Day {
  weather: string;
  news: string;
}

/** What each day at the ford brings, the first being today */
export const DAYS: Day[] = [
  {
    weather: 'Clear',
    news: 'The ferry rope has been spliced for the third time.',
  },
  { weather: 'Drizzle', news: 'Old Bess is selling her last pot of salve.' },
  { weather: 'Fog', news: 'A caravan is two days out, and Tam is nervous.' },
  { weather: 'Wind', news: 'Someone has been at the signpost again.' },
];

/** What the inn asks for the party's stay */
export const BILL: Entry[] = [
  { label: 'Beds, three nights', gold: 18 },
  { label: 'Eel stew', gold: 9 },
  { label: 'A broken stool', gold: 5 },
];

/** The fund for a new ferry: what it needs, in gold, and what can be given at once */
export const FUND = { goal: 100, gives: [10, 25, 50], cell: 10 };

/** What the fish market pays for a fish, in gold */
export const FISH = { price: 3 };

export interface Leg {
  from: string;
  to: string;
  days: number;
  miles: number;
}

/** Where the party has been, the first leg first */
export const JOURNEY: Leg[] = [
  { from: 'Mossy Ford', to: 'Hollow Gate', days: 2, miles: 18 },
  { from: 'Hollow Gate', to: 'Reedmarsh', days: 3, miles: 26 },
  { from: 'Reedmarsh', to: 'Mossy Ford', days: 3, miles: 26 },
  { from: 'Mossy Ford', to: 'Old Mill', days: 4, miles: 31 },
  { from: 'Old Mill', to: 'Mossy Ford', days: 4, miles: 31 },
  { from: 'Mossy Ford', to: 'Greywater', days: 6, miles: 52 },
  { from: 'Greywater', to: 'Hollow Gate', days: 5, miles: 44 },
  { from: 'Hollow Gate', to: 'Mossy Ford', days: 2, miles: 18 },
];

export interface Town {
  wind: 'north' | 'east' | 'south' | 'west';
  /** The mount hired, by id */
  mount: string | null;
  /** The fortunes told, by id */
  fortunes: string[];
  heirloom: 'kept' | 'pawned';
  /** The chores done today, by id */
  chores: string[];
  /** Tonight's song, by id */
  song: string | null;
  /** Who has each role: a member's id, by the role's id */
  roles: Record<string, string | null>;
  march: March;
  hunt: Hunt;
  staredown: { round: number; you: number; wolf: number };
  /** The accessibility settings, by `ACCESS_KINDS` key */
  access: Record<string, string>;
  /** The lantern's settings, by `LANTERN_KINDS` key */
  lantern: Record<string, string>;
  feast: Feast | null;
  sent: Letter[];
  /** Who is in training, by member id */
  training: Record<string, Training>;
  /** Gold kept at the bank */
  bank: number;
  fire: { wood: number; warmth: Record<string, number> };
  rings: number;
  gate: { open: boolean; tries: number };
  mill: 'outside' | 'inside';
  dog: { trust: number };
  patch: Plot[];
  /** The bridge lamps lit, by id */
  lit: string[];
  /** What is still to be claimed from the lost and found, by id */
  unclaimed: string[];
  /** Which of `DAYS` it is, from 0 */
  day: number;
  billPaid: boolean;
  /** Gold given to the ferry fund so far */
  fund: number;
  /** The hour now and the hour the sun sets, on a 24 hour clock */
  dusk: { hour: number; sunset: number };
  book: Book;
}

export const TOWN: Town = {
  wind: 'west',
  mount: null,
  fortunes: [],
  heirloom: 'kept',
  chores: ['water'],
  song: null,
  roles: { cook: 'oda', lookout: null, mender: null },
  march: {
    day: 3,
    days: 7,
    rations: 5,
    rationsMax: 12,
    to: 'Old Mill',
    miles: 14,
  },
  hunt: {
    quarry: 'Red Stag',
    distance: 6,
    wind: 'toward',
    noise: 3,
    arrows: 4,
  },
  staredown: { round: 0, you: STAREDOWN.nerve, wolf: STAREDOWN.nerve },
  access: Object.fromEntries(
    ACCESS_KINDS.flatMap(kind =>
      kind.settings.map(setting => [setting.key, setting.initial]),
    ),
  ),
  lantern: Object.fromEntries(
    LANTERN_KINDS.flatMap(kind =>
      kind.settings.map(setting => [setting.key, setting.initial]),
    ),
  ),
  feast: null,
  sent: [],
  training: {},
  bank: 80,
  fire: { wood: 4, warmth: { wren: 6, oda: 4, pim: 2 } },
  rings: 12,
  gate: { open: false, tries: 0 },
  mill: 'outside',
  dog: { trust: 4 },
  patch: ['ready', 'growing', 'empty'],
  lit: ['west'],
  unclaimed: LOST_AND_FOUND.map(({ id }) => id),
  day: 0,
  billPaid: false,
  fund: 35,
  dusk: { hour: 15, sunset: 20 },
  book: {
    earned: [
      { label: 'Bounty: Bog Rats', gold: 12 },
      { label: 'Sold a Wolf Pelt', gold: 30 },
      { label: 'Fight spoils', gold: 18 },
      { label: 'Ferry rope returned', gold: 25 },
    ],
    spent: [
      { label: 'Rest at camp', gold: 20 },
      { label: 'Rope', gold: 12 },
      { label: 'Tonic', gold: 25 },
    ],
  },
};
