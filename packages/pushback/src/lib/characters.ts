import {
  BOSS_ANSWERS,
  type PairId,
  type Role,
  ROLES,
  deckPool,
  poolOf,
} from './lines';
import { Rng, seedRng } from './random';
import { PLAYER_SHEETS, type SheetId } from './sprites';

export type CharacterId =
  | 'intern'
  | 'roadmap-owner'
  | 'head-of-product'
  | 'junior'
  | 'senior'
  | 'architect'
  | 'freelancer'
  | 'brand-designer'
  | 'design-lead'
  | 'stakeholder';

export type SceneId = 'floor' | 'meeting' | 'studio' | 'office';

export interface Character {
  id: CharacterId;
  name: string;
  role: Role | 'boss';
  intros: readonly string[];
  sheet: SheetId;
  knows: number;
}

export const CHARACTERS: readonly Character[] = [
  {
    id: 'intern',
    name: 'The Intern',
    role: 'pm',
    intros: [
      "Hi! Is this the meeting? I was told there'd be a meeting.",
      'Is this the stand-up? Do I stand up?',
      "Hi! I made a deck. It's mostly stock photos.",
    ],
    sheet: 'pm-jo',
    knows: 1,
  },
  {
    id: 'roadmap-owner',
    name: 'The Roadmap Owner',
    role: 'pm',
    intros: [
      "I have a slot for you. It's now. Make it count.",
      "I've got five minutes between two syncs. Go.",
      "You're on my roadmap. Right now. Enjoy it.",
    ],
    sheet: 'pm-piet',
    knows: 2,
  },
  {
    id: 'head-of-product',
    name: 'The Head of Product',
    role: 'pm',
    intros: [
      "I've heard about you. None of it was in the OKRs.",
      "Let's keep this strategic. No details, please.",
      "I've read your Slack messages. All of them.",
    ],
    sheet: 'pm-nadia',
    knows: 2,
  },
  {
    id: 'junior',
    name: 'The Junior',
    role: 'dev',
    intros: [
      "Give me a sec, the build's almost green.",
      'Is this a pairing session? I brought snacks.',
      'I watched three tutorials about you.',
    ],
    sheet: 'dev-sam',
    knows: 1,
  },
  {
    id: 'senior',
    name: 'The Senior',
    role: 'dev',
    intros: [
      "I've seen this pattern before. It didn't end well then either.",
      'I was here before the monolith. I built the monolith.',
      'Let me guess. Another framework?',
    ],
    sheet: 'dev-lena',
    knows: 2,
  },
  {
    id: 'architect',
    name: 'The Architect',
    role: 'dev',
    intros: [
      'Before we start: is this scalable?',
      "I've drawn a diagram of this conversation.",
      "Let's think about this in layers.",
    ],
    sheet: 'dev-bo',
    knows: 2,
  },
  {
    id: 'freelancer',
    name: 'The Freelancer',
    role: 'designer',
    intros: [
      "I'm only here until Thursday, so let's be quick.",
      'My day rate starts now.',
      "I've given this feedback at three agencies already.",
    ],
    sheet: 'designer-theo',
    knows: 1,
  },
  {
    id: 'brand-designer',
    name: 'The Brand Designer',
    role: 'designer',
    intros: [
      "That's not our blue.",
      'Is that font even licensed?',
      'I brought the brand book. All 140 pages.',
    ],
    sheet: 'designer-ines',
    knows: 2,
  },
  {
    id: 'design-lead',
    name: 'The Design Lead',
    role: 'designer',
    intros: [
      'Let me stop you right there.',
      "Let's take a step back.",
      'Have you considered the bigger picture?',
    ],
    sheet: 'designer-kim',
    knows: 2,
  },
  {
    id: 'stakeholder',
    name: 'The Stakeholder',
    role: 'boss',
    intros: [
      "Keep it short, I've got a call in five.",
      "I've read the summary of the summary.",
      'Walk me through it. Quickly. Without slides.',
    ],
    sheet: 'boss',
    knows: 0,
  },
];

const characterIndex = new Map(CHARACTERS.map(c => [c.id, c]));

export const characterById = (id: CharacterId): Character => {
  const character = characterIndex.get(id);
  if (!character) throw new Error(`Unknown character ${id}`);
  return character;
};

export const STAKEHOLDER = characterById('stakeholder');

const characterSalt = (id: CharacterId): number =>
  [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

export const repertoireFor = (
  character: Character,
  deck: readonly PairId[],
  seed: number,
): PairId[] => {
  const { role } = character;
  if (role === 'boss') return [];
  const rng = new Rng(seedRng(seed + characterSalt(character.id)));
  const own = deckPool(deck, role);
  const foreign = deck.filter(id => !own.includes(id));
  return [...own, ...rng.sample(foreign, character.knows)];
};

export const SCENE_OF: Record<Role | 'boss', SceneId> = {
  dev: 'floor',
  pm: 'meeting',
  designer: 'studio',
  boss: 'office',
};

export interface Stands {
  left: number;
  right: number;
  feet?: number;
  view?: number;
}

export const STANDS: Record<SceneId, Stands> = {
  floor: { left: 117, right: 277, feet: 233 },
  meeting: { left: 127, right: 287, feet: 234 },
  studio: { left: 128, right: 275, feet: 242 },
  office: { left: 116, right: 297, feet: 232 },
};

export type Look = 'a' | 'b';

export const LOOKS: Record<
  Role,
  Record<Look, { name: string; quip: string }>
> = {
  pm: {
    a: {
      name: 'Jo',
      quip: 'Carries sticky notes the way others carry knives.',
    },
    b: {
      name: 'Piet',
      quip: 'Remembers waterfall fondly. Says so in retros.',
    },
  },
  dev: {
    a: {
      name: 'Sam',
      quip: 'Three stickers on the laptop, one per framework he regrets.',
    },
    b: {
      name: 'Lena',
      quip: 'The band on her shirt split up before you heard of them.',
    },
  },
  designer: {
    a: {
      name: 'Ines',
      quip: 'The bun is tighter than your spacing scale.',
    },
    b: {
      name: 'Theo',
      quip: 'The flat-top sits on an 8-point grid.',
    },
  },
};

export type Tier = 1 | 2 | 3 | 'boss';

export interface Slot {
  tier: Tier;
  accuracy: number;
  sure?: number;
  menu: number;
  decoys: 'any' | 'two' | 'same' | 'all';
  silence: boolean;
}

export const BOSS_SLOT: Slot = {
  tier: 'boss',
  accuracy: 1,
  menu: 6,
  decoys: 'all',
  silence: true,
};

export const SLOTS: readonly Slot[] = [
  { tier: 1, accuracy: 0.6, sure: 0.8, menu: 3, decoys: 'any', silence: false },
  { tier: 2, accuracy: 0.7, menu: 5, decoys: 'any', silence: true },
  { tier: 3, accuracy: 0.85, menu: 6, decoys: 'any', silence: true },
  BOSS_SLOT,
];

export const DECK_PER_POOL = 8;

export const DECK_BOSS_ANSWERS = 2;

export const drawDeck = (rng: Rng): PairId[] =>
  ROLES.flatMap(role => {
    const pool = poolOf(role).map(p => p.id);
    const answers = pool.filter(id => BOSS_ANSWERS.has(id));
    const rest = pool.filter(id => !BOSS_ANSWERS.has(id));
    const drawn = new Set([
      ...rng.sample(answers, DECK_BOSS_ANSWERS),
      ...rng.sample(rest, DECK_PER_POOL - DECK_BOSS_ANSWERS),
    ]);
    return pool.filter(id => drawn.has(id));
  });

export interface Rules {
  reach: number;
  bossReach: number;
  bossMisses: number;
  momentum: number;
  momentumLoss: 'all' | number;
  micDrop: {
    worth: number;
    menu: number;
    silence: number;
  };
  reading: {
    wordsPerSecond: number;
    share: number;
  };
  hand: number;
  fatigue: number;
  menuExtra: number;
  timer: boolean;
  score: number;
}

export const RULES: Rules = {
  reach: 3,
  bossReach: 4,
  bossMisses: 3,
  momentum: 2,
  momentumLoss: 'all',
  micDrop: { worth: 2, menu: 8, silence: 0.75 },
  reading: { wordsPerSecond: 4, share: 1.1 },
  hand: 4,
  fatigue: 0.1,
  menuExtra: 0,
  timer: true,
  score: 1.5,
};

export type Mode = 'easy' | 'normal' | 'hard';

export const MODE_ORDER: readonly Mode[] = ['easy', 'normal', 'hard'];

export const MODES: Record<Mode, { buddy: boolean; rules: Rules }> = {
  easy: { buddy: true, rules: { ...RULES, timer: false, score: 1 } },
  normal: { buddy: false, rules: RULES },
  hard: {
    buddy: false,
    rules: {
      ...RULES,
      bossMisses: 2,
      fatigue: 0.07,
      reading: { ...RULES.reading, share: 0.7 },
      menuExtra: 2,
      score: 2,
    },
  },
};

export const nextMode = (mode: Mode): Mode =>
  MODE_ORDER[(MODE_ORDER.indexOf(mode) + 1) % MODE_ORDER.length]!;

export const stepMode = (mode: Mode, step: 1 | -1): Mode =>
  MODE_ORDER[
    (MODE_ORDER.indexOf(mode) + step + MODE_ORDER.length) % MODE_ORDER.length
  ]!;

export const MODE_LABELS: Record<Mode, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
};

export const roleOrder = (role: Role): Role[] => {
  const index = ROLES.indexOf(role);
  return [role, ROLES[(index + 1) % 3]!, ROLES[(index + 2) % 3]!];
};

export interface RunSlot {
  character: CharacterId;
  slot: Slot;
}

export interface Run {
  seed: number;
  deck: PairId[];
  slots: RunSlot[];
}

export const bossIndex = (run: Run): number => run.slots.length - 1;

export const drawRun = (role: Role, look: Look, seed: number): Run => {
  const rng = new Rng(seedRng(seed));
  const deck = drawDeck(rng);
  const slots: RunSlot[] = [];
  const taken = new Set<SheetId>([PLAYER_SHEETS[role][look]]);
  const [own, ...foreign] = roleOrder(role);
  for (const opponentRole of [own!, ...rng.shuffle(foreign)]) {
    const cast = rng.shuffle(CHARACTERS.filter(c => c.role === opponentRole));
    let drawn = false;
    for (const character of cast) {
      if (!drawn && !taken.has(character.sheet)) {
        taken.add(character.sheet);
        slots.push({ character: character.id, slot: SLOTS[slots.length]! });
        drawn = true;
      }
    }
  }
  slots.push({ character: 'stakeholder', slot: BOSS_SLOT });
  return { seed, deck, slots };
};
