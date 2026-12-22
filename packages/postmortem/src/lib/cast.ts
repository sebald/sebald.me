export const PEOPLE = [
  'pm-jo',
  'pm-piet',
  'pm-nadia',
  'dev-sam',
  'dev-lena',
  'dev-bo',
  'designer-ines',
  'designer-theo',
  'designer-kim',
  'boss',
  'intern',
  'it',
  'agile-coach',
  'leni',
] as const;

export type PersonId = (typeof PEOPLE)[number];

export const OBJECTS = [
  'laptop',
  'yoghurt',
  'production',
  'inbox',
  'coffee-pot',
  'roadmap',
  'main-branch',
] as const;

export type ObjectId = (typeof OBJECTS)[number];

export type CharacterId = PersonId | ObjectId;

export const isPerson = (id: CharacterId): id is PersonId =>
  (PEOPLE as readonly string[]).includes(id);

/** Who cannot talk: the last line of a case they caused describes them, and is no quote */
const SPEECHLESS: ReadonlySet<CharacterId> = new Set(['leni', ...OBJECTS]);

export const canTalk = (id: CharacterId) => !SPEECHLESS.has(id);

/** How statements and the screens name a character */
export const NAMES: Record<CharacterId, string> = {
  'pm-jo': 'Jo',
  'pm-piet': 'Piet',
  'pm-nadia': 'Nadia',
  'dev-sam': 'Sam',
  'dev-lena': 'Lena',
  'dev-bo': 'Bo',
  'designer-ines': 'Ines',
  'designer-theo': 'Theo',
  'designer-kim': 'Kim',
  boss: 'the Boss',
  intern: 'the Intern',
  it: 'IT',
  'agile-coach': 'the Agile Coach',
  leni: 'Leni',
  laptop: 'the laptop',
  yoghurt: 'the yoghurt',
  production: 'production',
  inbox: 'the company inbox',
  'coffee-pot': 'the coffee pot',
  roadmap: 'the Q3 roadmap',
  'main-branch': 'the main branch',
};
