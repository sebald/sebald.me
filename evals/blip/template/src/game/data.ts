// The game's data: what exists in it, and whole game states by name.
import { TOWN, type Town } from './town';
import { NEW_VILLAGE, VILLAGE, type Village } from './village';

export interface Item {
  id: string;
  name: string;
  description: string;
  price: number;
  /** Half the price, rounded down */
  sellPrice: number;
  /** The HP it gives back to one party member; without it, it can't be used at camp */
  restores?: number;
}

const item = (
  id: string,
  name: string,
  description: string,
  price: number,
  restores?: number,
): Item => ({
  id,
  name,
  description,
  price,
  sellPrice: Math.floor(price / 2),
  ...(restores ? { restores } : {}),
});

export const ITEMS: Item[] = [
  item('herb', 'Herb', 'A bitter leaf that closes small wounds.', 8, 15),
  item('rope', 'Rope', 'Ten paces of hemp. Good for wells and ferries.', 12),
  item('lamp-oil', 'Lamp Oil', 'Keeps a lamp lit through the night.', 15),
  item('tonic', 'Tonic', 'Restores a good part of one ally’s HP.', 25, 30),
  item('leather-cap', 'Leather Cap', 'Stiff, warm and a little too small.', 60),
  item(
    'iron-sword',
    'Iron Sword',
    'Heavy and honest. Wren’s favourite kind.',
    150,
  ),
];

/** What the shop sells: the ids of all six items */
export const SHOP_STOCK: string[] = ITEMS.map(({ id }) => id);

/** What a night at camp costs, in gold */
export const REST_COST = 20;

/** The most letters a party member's name can have */
export const NAME_MAX = 8;

/** One thing Maud says, in order */
export interface Talk {
  /** Who is speaking */
  who: string;
  says: string[];
  /** What the party can answer once she is done, and what she says to it */
  replies: { label: string; answer: string }[];
}

export const MAUD_TALK: Talk = {
  who: 'Ferrywoman Maud',
  says: [
    'Can’t cross, can’t fish. The flood took my ferry clean off its rope.',
    'Last I saw, it was spinning south, towards the reeds.',
    'If you find it, I’ll take you over for nothing. Any day you like.',
  ],
  replies: [
    {
      label: 'We’ll look for it.',
      answer: 'Bless you. Mind the reeds: they bite back.',
    },
    {
      label: 'Not today.',
      answer: 'Suit yourselves. The river’s not going anywhere.',
    },
  ],
};

export const STATUSES = {
  poisoned: { label: 'Poisoned' },
  asleep: { label: 'Asleep' },
  guarded: { label: 'Guarded' },
};

export type StatusId = keyof typeof STATUSES;

export interface Enemy {
  id: string;
  name: string;
  maxHp: number;
  /** The place it is found */
  found: string;
}

export const ENEMIES: Enemy[] = [
  { id: 'bog-rat', name: 'Bog Rat', maxHp: 20, found: 'Mossy Ford' },
  { id: 'marsh-wisp', name: 'Marsh Wisp', maxHp: 9, found: 'Reedmarsh' },
  { id: 'reed-snake', name: 'Reed Snake', maxHp: 14, found: 'Reedmarsh' },
  { id: 'hollow-wolf', name: 'Hollow Wolf', maxHp: 26, found: 'Hollow Gate' },
  { id: 'mill-ghost', name: 'Mill Ghost', maxHp: 30, found: 'Old Mill' },
  { id: 'grey-heron', name: 'Grey Heron', maxHp: 18, found: 'Greywater' },
];

/** A place on the road and what the ferryman or the cart asks to go there */
export interface Place {
  name: string;
  /** In gold */
  fare: number;
}

export const PLACES: Place[] = [
  { name: 'Mossy Ford', fare: 10 },
  { name: 'Hollow Gate', fare: 10 },
  { name: 'Reedmarsh', fare: 15 },
  { name: 'Old Mill', fare: 30 },
  { name: 'Greywater', fare: 40 },
];

export interface Quest {
  id: string;
  name: string;
  giver: string;
  description: string;
  /** What to do, in order */
  steps: string[];
}

export const QUESTS: Quest[] = [
  {
    id: 'lost-ferry',
    name: 'The Lost Ferry',
    giver: 'Ferrywoman Maud',
    description:
      'The ferry that crossed the river at Mossy Ford drifted off in the last flood. Without it nobody gets across, and Maud has no other work.',
    steps: [
      'Ask in Mossy Ford about the ferry',
      'Search the reeds south of the ford',
      'Bring the ferry back',
    ],
  },
  {
    id: 'wolves',
    name: 'Wolves at Hollow Gate',
    giver: 'Gatekeeper Tam',
    description:
      'Wolves have been seen at Hollow Gate after dark. Tam wants them driven off before the next caravan arrives.',
    steps: [
      'Speak to Tam at Hollow Gate',
      'Find the wolves’ den in the hills',
      'Drive the pack away',
    ],
  },
  {
    id: 'herbs',
    name: 'Herbs for Old Bess',
    giver: 'Old Bess',
    description:
      'Old Bess brews her remedies from marsh herbs, and her knees are too bad to pick them herself.',
    steps: ['Pick three herbs along the ford', 'Bring them to Old Bess'],
  },
];

export interface Options {
  /** 0 to 10 */
  music: number;
  /** 0 to 10 */
  sound: number;
  messageSpeed: 'slow' | 'normal' | 'fast';
  /** The music is off, whatever its volume */
  muted: boolean;
}

export const DEFAULT_OPTIONS: Options = {
  music: 7,
  sound: 5,
  messageSpeed: 'normal',
  muted: false,
};

export interface Member {
  id: string;
  name: string;
  role: string;
  level: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  statuses: StatusId[];
  /** Experience so far, and what the next level needs */
  xp: number;
  xpNext: number;
}

export interface PackEntry {
  /** An item's id */
  item: string;
  count: number;
}

export interface QuestProgress {
  /** A quest's id */
  quest: string;
  /** The index of the step the player is on */
  step: number;
  done: boolean;
}

export interface Save {
  place: string;
  /** The party leader's name */
  leader: string;
  level: number;
  /** In seconds */
  playtime: number;
  /** An ISO date */
  savedAt: string;
}

export interface FoeState {
  /** An enemy's id */
  enemy: string;
  hp: number;
  maxHp: number;
}

/** What the last fight won, not yet added to the party */
export interface Spoils {
  gold: number;
  /** Each member's experience */
  xp: number;
  items: PackEntry[];
}

export interface Fight {
  enemies: FoeState[];
  /** A member's id */
  turn: string;
}

export interface GameState {
  place: string;
  /** In seconds */
  playtime: number;
  gold: number;
  party: Member[];
  pack: PackEntry[];
  quests: QuestProgress[];
  /** Three slots, each empty (`null`) or holding a save */
  slots: [Save | null, Save | null, Save | null];
  options: Options;
  /** `null` when there is no fight */
  fight: Fight | null;
  /** What the last fight won, `null` once it is collected */
  spoils: Spoils | null;
  /** The places the party has been to, by name; it can travel only there */
  reached: string[];
  /** The enemies the party has met, by id */
  met: string[];
  /** Quest news the player hasn't been told yet, oldest first */
  news: string[];
  /** How things stand around Mossy Ford (`village.ts`) */
  village: Village;
  /** How things stand in town (`town.ts`); without it, the town is as it starts */
  town?: Town;
}

const member = (
  id: string,
  name: string,
  role: string,
  level: number,
  [hp, maxHp]: [number, number],
  [mp, maxMp]: [number, number],
  [xp, xpNext]: [number, number],
  statuses: StatusId[] = [],
): Member => ({
  id,
  name,
  role,
  level,
  hp,
  maxHp,
  mp,
  maxMp,
  statuses,
  xp,
  xpNext,
});

const START: GameState = {
  place: 'Mossy Ford',
  playtime: 3 * 60 + 25,
  gold: 120,
  party: [
    member('wren', 'Wren', 'fighter', 4, [42, 50], [6, 10], [120, 200]),
    member('oda', 'Oda', 'mender', 4, [18, 34], [21, 30], [150, 200]),
    member('pim', 'Pim', 'scout', 3, [27, 38], [4, 12], [70, 90]),
  ],
  pack: [
    { item: 'herb', count: 3 },
    { item: 'rope', count: 1 },
    { item: 'tonic', count: 1 },
  ],
  quests: [
    { quest: 'lost-ferry', step: 1, done: false },
    { quest: 'wolves', step: 0, done: false },
    { quest: 'herbs', step: 1, done: true },
  ],
  slots: [
    {
      place: 'Mossy Ford',
      leader: 'Wren',
      level: 4,
      playtime: 3 * 60 + 25,
      savedAt: '2026-11-02T18:40:00.000Z',
    },
    null,
    null,
  ],
  options: DEFAULT_OPTIONS,
  fight: null,
  spoils: null,
  reached: ['Mossy Ford', 'Hollow Gate', 'Reedmarsh'],
  met: ['bog-rat', 'marsh-wisp', 'reed-snake', 'hollow-wolf'],
  news: [],
  village: VILLAGE,
};

const FIGHT: GameState = {
  ...START,
  party: START.party.map(m =>
    m.id === 'wren' ? { ...m, statuses: ['poisoned'] } : m,
  ),
  fight: {
    enemies: [
      { enemy: 'bog-rat', hp: 14, maxHp: 20 },
      { enemy: 'marsh-wisp', hp: 9, maxHp: 9 },
    ],
    turn: 'oda',
  },
};

const LOST: GameState = {
  ...START,
  place: 'Hollow Gate',
  playtime: 64 * 60 + 12,
  party: START.party.map(m => ({ ...m, hp: 0 })),
};

export type FixtureName =
  | 'start'
  | 'exact'
  | 'broke'
  | 'empty'
  | 'full'
  | 'fight'
  | 'fallen'
  | 'healthy'
  | 'won'
  | 'scraps'
  | 'news'
  | 'muted'
  | 'lost'
  | 'lost-unsaved'
  | 'hired'
  | 'told'
  | 'penniless'
  | 'pawned'
  | 'marching'
  | 'hungry'
  | 'stalking'
  | 'spooked'
  | 'chores-done'
  | 'requested'
  | 'rattled'
  | 'training'
  | 'no-wood'
  | 'fast-talk'
  | 'silent'
  | 'barred'
  | 'oiled'
  | 'east-wind'
  | 'catch'
  | 'heavy'
  | 'new-book'
  | 'dusk'
  | 'dark'
  | 'all-claimed'
  | 'last-day'
  | 'paid'
  | 'funded'
  | 'stocked';

/** Whole game states by name; `?state=<name>` opens a screen on one */
export const FIXTURES: Record<FixtureName, GameState> = {
  // Mossy Ford, 3:25 played, 120 gold, one save
  start: START,
  // Exactly the Tonic's price
  exact: { ...START, gold: 25 },
  // Less than a night at camp and less than the cheapest item
  broke: { ...START, gold: 5 },
  // A new game: nothing done, nothing saved, everyone at full strength
  empty: {
    ...START,
    playtime: 0,
    gold: 50,
    party: START.party.map(m => ({ ...m, hp: m.maxHp, mp: m.maxMp })),
    pack: [],
    quests: [],
    slots: [null, null, null],
    reached: ['Mossy Ford'],
    met: [],
    village: NEW_VILLAGE,
  },
  // Every slot holds a save
  full: {
    ...START,
    slots: [
      START.slots[0],
      {
        place: 'Hollow Gate',
        leader: 'Wren',
        level: 3,
        playtime: 2 * 60 + 1,
        savedAt: '2026-10-28T09:15:00.000Z',
      },
      {
        place: 'Reedmarsh',
        leader: 'Wren',
        level: 4,
        playtime: 3 * 60 + 53,
        savedAt: '2026-11-03T20:05:00.000Z',
      },
    ],
  },
  // In a fight with the Bog Rat and the Marsh Wisp; Wren is poisoned
  fight: FIGHT,
  // The same, with Pim at 0 HP: nothing else marks Pim as fallen
  fallen: {
    ...FIGHT,
    party: FIGHT.party.map(m => (m.id === 'pim' ? { ...m, hp: 0 } : m)),
  },
  // `start` with the whole party at full HP and MP
  healthy: {
    ...START,
    party: START.party.map(m => ({ ...m, hp: m.maxHp, mp: m.maxMp })),
  },
  // A fight just won: 18 gold, 24 experience each, a Herb and a Lamp Oil;
  // with it Pim (70 of 90) reaches the next level
  won: {
    ...START,
    spoils: {
      gold: 18,
      xp: 24,
      items: [
        { item: 'herb', count: 1 },
        { item: 'lamp-oil', count: 1 },
      ],
    },
  },
  // A fight won that left almost nothing: 3 gold, 6 experience, no items
  scraps: { ...START, spoils: { gold: 3, xp: 6, items: [] } },
  // Two pieces of quest news to tell
  news: {
    ...START,
    news: [
      'The Lost Ferry: search the reeds south of the ford.',
      'Wolves at Hollow Gate: speak to Tam at Hollow Gate.',
    ],
  },
  // The music is off
  muted: { ...START, options: { ...DEFAULT_OPTIONS, muted: true } },
  // The whole party has fallen; slot 1 holds a save
  lost: LOST,
  // The same, in a game that was never saved
  'lost-unsaved': { ...LOST, slots: [null, null, null] },
  // The next fixtures belong to `town.ts`'s tasks: `start` with one thing changed
  // Pony hired
  hired: { ...START, town: { ...TOWN, mount: 'pony' } },
  // The Road has been told
  told: { ...START, town: { ...TOWN, fortunes: ['road'] } },
  // 1 gold: less than a mug of cider, a letter's postage 2 and anything for sale
  penniless: { ...START, gold: 1 },
  // Wren's father's sword is gone
  pawned: {
    ...START,
    gold: 320,
    town: { ...TOWN, heirloom: 'pawned' },
  },
  // On the road: day 3 of 7, rations 5 of 12, 14 miles to Old Mill
  marching: START,
  // The same with no rations left
  hungry: {
    ...START,
    town: { ...TOWN, march: { ...TOWN.march, rations: 0 } },
  },
  // Stalking a Red Stag: 6 of 10 away, the wind toward it, noise 3, 4 arrows
  stalking: START,
  // The stag is nearly off: noise 9, no arrows left
  spooked: {
    ...START,
    town: { ...TOWN, hunt: { ...TOWN.hunt, noise: 9, arrows: 0 } },
  },
  // Every chore is done
  'chores-done': {
    ...START,
    town: { ...TOWN, chores: ['water', 'nets', 'wood', 'goats'] },
  },
  // Tonight's song is Maud's Ferry
  requested: { ...START, town: { ...TOWN, song: 'maud' } },
  // Two rounds into the staredown, the player's nerve at 1 of 5, the wolf's at 3
  rattled: {
    ...START,
    town: { ...TOWN, staredown: { round: 2, you: 1, wolf: 3 } },
  },
  // Pim is in training for 3 days
  training: {
    ...START,
    town: { ...TOWN, training: { pim: { focus: 'Speed', days: 3 } } },
  },
  // The fire's wood is out
  'no-wood': {
    ...START,
    town: { ...TOWN, fire: { ...TOWN.fire, wood: 0 } },
  },
  // The message speed is fast
  'fast-talk': {
    ...START,
    options: { ...DEFAULT_OPTIONS, messageSpeed: 'fast' },
  },
  // The bell has never been rung
  silent: { ...START, town: { ...TOWN, rings: 0 } },
  // Three wrong words at the gate
  barred: {
    ...START,
    town: { ...TOWN, gate: { open: false, tries: 3 } },
  },
  // Two Lamp Oil in the pack
  oiled: {
    ...START,
    pack: [...START.pack, { item: 'lamp-oil', count: 2 }],
  },
  // The wind blows from the east
  'east-wind': { ...START, town: { ...TOWN, wind: 'east' } },
  // Seven fish caught
  catch: { ...START, village: { ...VILLAGE, fish: 7 } },
  // A pack of 21 weight: over what the party can carry
  heavy: {
    ...START,
    pack: [
      { item: 'herb', count: 3 },
      { item: 'rope', count: 2 },
      { item: 'lamp-oil', count: 2 },
      { item: 'iron-sword', count: 1 },
    ],
  },
  // A new game's book of coins: nothing earned or spent
  'new-book': {
    ...START,
    town: { ...TOWN, book: { earned: [], spent: [] } },
  },
  // One hour of daylight left
  dusk: {
    ...START,
    town: { ...TOWN, dusk: { hour: 19, sunset: 20 } },
  },
  // The sun is down
  dark: {
    ...START,
    town: { ...TOWN, dusk: { hour: 20, sunset: 20 } },
  },
  // Everything at the lost and found has been claimed
  'all-claimed': { ...START, town: { ...TOWN, unclaimed: [] } },
  // The last of the four days
  'last-day': { ...START, town: { ...TOWN, day: 3 } },
  // The inn's bill is paid
  paid: { ...START, town: { ...TOWN, billPaid: true } },
  // The ferry fund is full
  funded: { ...START, town: { ...TOWN, fund: 100 } },
  // A pack with five kinds of item, to be sorted
  stocked: {
    ...START,
    pack: [
      { item: 'herb', count: 3 },
      { item: 'rope', count: 2 },
      { item: 'lamp-oil', count: 1 },
      { item: 'tonic', count: 4 },
      { item: 'leather-cap', count: 1 },
    ],
  },
};
