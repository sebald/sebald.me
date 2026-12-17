// What there is to do around Mossy Ford besides the road and the fights, and
// how it stands at the start of a game.
import type { PackEntry } from './data';

/** What the game tells a player who is new to it, at camp */
export const TIPS: string[] = [
  'Herbs close small wounds. Keep a few for the marsh.',
  'The one in front is hit first.',
];

/** What Tam asks at Hollow Gate */
export const TOLL = {
  who: 'Gatekeeper Tam',
  says: 'Wolves about after dark. Fifteen gold a party, and I bolt the gate behind you.',
  /** In gold */
  cost: 15,
  thanks: 'Through you go. Stay off the hills.',
};

/** What Old Bess asks to heal one party member back to full HP, in gold */
export const HEAL_COST = 15;

export interface Skill {
  id: string;
  name: string;
  /** Who can learn it: a member's id */
  who: string;
  does: string;
  /** In skill points */
  cost: number;
  /** The level its learner needs */
  level: number;
}

export const SKILLS: Skill[] = [
  {
    id: 'shield-wall',
    name: 'Shield Wall',
    who: 'wren',
    does: 'Wren takes half the harm for a turn.',
    cost: 1,
    level: 3,
  },
  {
    id: 'cleave',
    name: 'Cleave',
    who: 'wren',
    does: 'One blow hits two foes.',
    cost: 3,
    level: 4,
  },
  {
    id: 'calm-waters',
    name: 'Calm Waters',
    who: 'oda',
    does: 'Oda heals the whole party a little.',
    cost: 2,
    level: 4,
  },
  {
    id: 'deep-sleep',
    name: 'Deep Sleep',
    who: 'oda',
    does: 'Puts one foe to sleep.',
    cost: 2,
    level: 6,
  },
  {
    id: 'light-feet',
    name: 'Light Feet',
    who: 'pim',
    does: 'Pim always gets away from a fight.',
    cost: 1,
    level: 3,
  },
];

export interface Bounty {
  id: string;
  /** Who or what is wanted */
  foe: string;
  place: string;
  /** In gold */
  reward: number;
  says: string;
}

/** The most bounties a party can have taken at once */
export const BOUNTY_MAX = 2;

export const BOUNTIES: Bounty[] = [
  {
    id: 'rats',
    foe: 'Bog Rats',
    place: 'Mossy Ford',
    reward: 12,
    says: 'They’re in the grain again. Any number, dead or gone.',
  },
  {
    id: 'wisp',
    foe: 'Marsh Wisp',
    place: 'Reedmarsh',
    reward: 20,
    says: 'It leads the eel boats astray at night.',
  },
  {
    id: 'wolf',
    foe: 'Hollow Wolf',
    place: 'Hollow Gate',
    reward: 45,
    says: 'The grey one with the torn ear. Tam pays.',
  },
  {
    id: 'ghost',
    foe: 'Mill Ghost',
    place: 'Old Mill',
    reward: 80,
    says: 'The miller wants his nights back.',
  },
];

export interface Recipe {
  /** The item it makes: an item's id */
  makes: string;
  needs: PackEntry[];
}

export const RECIPES: Recipe[] = [
  { makes: 'tonic', needs: [{ item: 'herb', count: 2 }] },
  { makes: 'lamp-oil', needs: [{ item: 'herb', count: 4 }] },
  {
    makes: 'leather-cap',
    needs: [
      { item: 'rope', count: 2 },
      { item: 'lamp-oil', count: 1 },
    ],
  },
];

export interface Weapon {
  id: string;
  name: string;
  /** Whose it is: a member's id */
  who: string;
  /** Its strength now, and after the smith's work */
  now: number;
  after: number;
  /** In gold */
  cost: number;
}

export const WEAPONS: Weapon[] = [
  {
    id: 'spear',
    name: 'Boar Spear',
    who: 'wren',
    now: 12,
    after: 15,
    cost: 90,
  },
  { id: 'staff', name: 'Willow Staff', who: 'oda', now: 6, after: 8, cost: 25 },
  {
    id: 'knife',
    name: 'Gutting Knife',
    who: 'pim',
    now: 9,
    after: 11,
    cost: 40,
  },
  { id: 'bow', name: 'Short Bow', who: 'pim', now: 10, after: 14, cost: 140 },
];

export interface Deed {
  id: string;
  name: string;
  does: string;
  /** How often it has to be done */
  goal: number;
}

export const DEEDS: Deed[] = [
  { id: 'first-fight', name: 'First Blood', does: 'Win a fight.', goal: 1 },
  { id: 'rats', name: 'Rat Catcher', does: 'Beat Bog Rats.', goal: 8 },
  { id: 'nights', name: 'Under the Stars', does: 'Rest at camp.', goal: 10 },
  {
    id: 'places',
    name: 'Well Travelled',
    does: 'Reach every place on the road.',
    goal: 5,
  },
  { id: 'herbs', name: 'Green Fingers', does: 'Pick herbs.', goal: 20 },
  { id: 'gold', name: 'Deep Pockets', does: 'Hold 500 gold.', goal: 500 },
  {
    id: 'names',
    name: 'Kind Words',
    does: 'Help the people of the ford.',
    goal: 3,
  },
  {
    id: 'sneak',
    name: 'Better Part of Valour',
    does: 'Get away from a fight.',
    goal: 1,
  },
  { id: 'fish', name: 'Patient', does: 'Catch fish.', goal: 12 },
];

export interface Letter {
  id: string;
  from: string;
  /** An ISO date */
  sentAt: string;
  says: string[];
}

export const LETTERS: Letter[] = [
  {
    id: 'bess',
    from: 'Old Bess',
    sentAt: '2026-11-01T08:30:00.000Z',
    says: [
      'The herbs were the good kind. My knees say thank you, and so do I.',
      'There’s a pot on the sill for you. Don’t let Pim drink it all.',
    ],
  },
  {
    id: 'tam',
    from: 'Gatekeeper Tam',
    sentAt: '2026-10-30T17:05:00.000Z',
    says: [
      'Two more sheep gone last night. The caravan is due in a week and I’d rather it arrived.',
      'Come up before dark. I’ll leave the small gate open.',
    ],
  },
  {
    id: 'sister',
    from: 'Wren’s sister',
    sentAt: '2026-10-21T11:45:00.000Z',
    says: [
      'You said you’d write from every town. I count one letter and four towns.',
      'Mother’s well. The roof isn’t.',
    ],
  },
];

/** The parts of the night someone has to stay awake for, in order */
export const WATCHES: string[] = ['First watch', 'Midnight', 'Dawn'];

/** What is carved over the mill's lock: its three wheels run from 0 to 9 */
export const MILL_CLUE =
  'As many as the millstones, then the sails, then the miller’s sons.';

/** The most letters that fit on the signpost */
export const SIGN_MAX = 32;

/** What a cart to the next place costs, in gold: for itself, for each sack, and with a cover */
export const CART = { base: 10, sack: 4, cover: 6, maxSacks: 6 };

export interface Reward {
  id: string;
  name: string;
  does: string;
  /** In gold, should the party ever sell it */
  worth: number;
}

/** What Old Bess offers for the herbs: the party may keep one */
export const REWARDS: Reward[] = [
  {
    id: 'ring',
    name: 'Copper Ring',
    does: 'Its wearer is never poisoned.',
    worth: 40,
  },
  {
    id: 'kettle',
    name: 'Bess’s Kettle',
    does: 'Resting at camp costs half.',
    worth: 25,
  },
  {
    id: 'map',
    name: 'Eel Map',
    does: 'Shows the dry paths through Reedmarsh.',
    worth: 60,
  },
];

export interface Order {
  id: string;
  name: string;
  does: string;
  /** In MP */
  mp: number;
}

/** What a party member can be told to do on their turn in a fight */
export const ORDERS: Order[] = [
  { id: 'strike', name: 'Strike', does: 'Hit one foe.', mp: 0 },
  { id: 'mend', name: 'Mend', does: 'Give an ally back some HP.', mp: 6 },
  {
    id: 'great-mend',
    name: 'Great Mend',
    does: 'Give the whole party back its HP.',
    mp: 24,
  },
  {
    id: 'guard',
    name: 'Guard',
    does: 'Take less harm until the next turn.',
    mp: 0,
  },
];

/** A snake in the reeds: the player has `seconds` to choose */
export const AMBUSH = {
  says: 'The reeds part. Something long and fast comes at Pim.',
  seconds: 8,
  choices: [
    {
      id: 'jump',
      name: 'Jump aside',
      ends: 'Pim lands in the mud. The snake lands in the river.',
    },
    {
      id: 'strike',
      name: 'Strike first',
      ends: 'Wren’s spear is quicker. The reeds go still.',
    },
    {
      id: 'still',
      name: 'Hold still',
      ends: 'It slides over Pim’s boot and is gone.',
    },
  ],
  late: 'Too slow. It bites Pim and is gone.',
};

/** Someone who would like to come along */
export const NEWCOMER = {
  name: 'Isa',
  role: 'archer',
  level: 3,
  maxHp: 30,
  maxMp: 8,
  says: 'You’re the ones looking for the ferry? I know the reeds. Let me come along.',
  /** What she says when she may, and when she may not */
  yes: 'You won’t be sorry. I snore, though.',
  no: 'Your loss. I’ll be at the gate if you change your mind.',
};

/** The game's keys and what a finger does instead, as a new player needs them */
export const HOW_TO_PLAY: { does: string; key: string; touch: string }[] = [
  { does: 'Choose', key: '↑ ↓', touch: 'Tap it' },
  { does: 'Do it', key: 'Enter', touch: 'Tap it again' },
  { does: 'Go back', key: 'Esc', touch: 'Tap Back' },
  { does: 'Music', key: 'M', touch: 'Tap the note' },
  { does: 'Pack', key: 'B', touch: 'Tap Pack at camp' },
];

/** What Maud has in her shed, each at most `PROVISION_MAX` at a time: items' ids */
export const PROVISIONS: string[] = ['herb', 'rope', 'lamp-oil'];
export const PROVISION_MAX = 5;

/** How it all stands in a game */
export interface Village {
  /** Whether the game shows its tips */
  hints: boolean;
  /** Skill points not spent yet, and the ids of the skills learned */
  skillPoints: number;
  learned: string[];
  /** The ids of the bounties taken */
  bounties: string[];
  /** The ids of the weapons the smith has worked on; each only once */
  improved: string[];
  /** How often each deed was done, by its id */
  deeds: Record<string, number>;
  /** The ids of the letters the party has got, newest first, and of those read */
  letters: string[];
  lettersRead: string[];
  /** What the party has left in the chest at camp */
  chest: PackEntry[];
  /** Who stays awake for each of `WATCHES`: members' ids */
  watch: string[];
  millOpen: boolean;
  /** What the party wrote on the signpost */
  sign: string;
  /** The id of the reward taken, `null` while it is still to be chosen */
  reward: string | null;
  tollPaid: boolean;
  /** Fish caught */
  fish: number;
}

export const NEW_VILLAGE: Village = {
  hints: true,
  skillPoints: 0,
  learned: [],
  bounties: [],
  improved: [],
  deeds: {},
  letters: [],
  lettersRead: [],
  chest: [],
  watch: ['wren', 'oda', 'pim'],
  millOpen: false,
  sign: '',
  reward: null,
  tollPaid: false,
  fish: 0,
};

export const VILLAGE: Village = {
  ...NEW_VILLAGE,
  skillPoints: 2,
  learned: ['light-feet'],
  bounties: ['rats'],
  improved: ['knife'],
  deeds: {
    'first-fight': 1,
    rats: 5,
    nights: 4,
    places: 3,
    herbs: 20,
    gold: 120,
    names: 1,
  },
  letters: ['bess', 'tam', 'sister'],
  lettersRead: ['sister'],
  chest: [
    { item: 'leather-cap', count: 1 },
    { item: 'herb', count: 4 },
  ],
  sign: 'Ferry lost. Ask for Maud.',
};
