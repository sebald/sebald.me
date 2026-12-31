export const PEOPLE = [
  'pm-jo',
  'pm-piet',
  'pm-nadia',
  'dev-sam',
  'dev-lena',
  'dev-bo',
  'designer-ines',
  'designer-theo',
  'designer-rosa',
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
  'rubber-duck',
  'birthday-cake',
  'remote',
  'parcel',
  'label-maker',
  'clock',
  'marker',
  'scissors',
  'fruit-bowl',
  'toaster',
  't-shirt',
  'budget',
  'note',
  'mug',
  'farewell-card',
  'assistant',
  'press-release',
  'umbrella',
  'suggestion-box',
  'web-address',
] as const;

export type ObjectId = (typeof OBJECTS)[number];

export type CharacterId = PersonId | ObjectId;

export const isPerson = (id: CharacterId): id is PersonId =>
  (PEOPLE as readonly string[]).includes(id);

const ROSTER: readonly CharacterId[] = [...PEOPLE, ...OBJECTS];

export const byRoster = (a: CharacterId, b: CharacterId) =>
  ROSTER.indexOf(a) - ROSTER.indexOf(b);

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
  'designer-rosa': 'Rosa',
  boss: 'Walter',
  intern: 'Finn',
  it: 'Uwe',
  'agile-coach': 'Arne',
  leni: 'Leni',
  laptop: 'the laptop',
  yoghurt: 'the yoghurt',
  production: 'production',
  inbox: 'the company inbox',
  'coffee-pot': 'the coffee pot',
  roadmap: 'the Q3 roadmap',
  'main-branch': 'the main branch',
  'rubber-duck': 'the rubber duck',
  'birthday-cake': 'the birthday cake',
  remote: 'the remote',
  parcel: 'the parcel',
  'label-maker': 'the label maker',
  clock: 'the office clock',
  marker: 'the permanent marker',
  // Statements say "was", so not "the scissors"
  scissors: 'the pair of scissors',
  'fruit-bowl': 'the fruit bowl',
  toaster: 'the toaster',
  // "T-shirt" breaks after its hyphen at a line's end, and Fira Code has no non-breaking one
  't-shirt': 'the shirt',
  budget: 'the budget',
  note: 'the note',
  mug: 'the mug',
  'farewell-card': 'the farewell card',
  assistant: 'the assistant',
  'press-release': 'the press release',
  umbrella: 'the umbrella',
  'suggestion-box': 'the suggestion box',
  'web-address': 'the web address',
};

/** What a person does in the office, for the second line of their nameplate. Statements never use it */
export const JOBS: Record<PersonId, string> = {
  'pm-jo': 'PM',
  'pm-piet': 'PM',
  'pm-nadia': 'PM',
  'dev-sam': 'Dev',
  'dev-lena': 'Dev',
  'dev-bo': 'Dev',
  'designer-ines': 'Designer',
  'designer-theo': 'Designer',
  'designer-rosa': 'Designer',
  boss: 'Boss',
  intern: 'Intern',
  it: 'IT',
  'agile-coach': 'Agile Coach',
  leni: 'Office dog',
};

/** A job that is too long for the plate on a small face, on a phone or in a small window. For the eye: a screen reader hears `JOBS` */
export const SHORT_JOBS: Partial<Record<PersonId, string>> = {
  'agile-coach': 'Coach',
  leni: 'Dog',
};
