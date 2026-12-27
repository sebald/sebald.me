import { type SceneId, SCENE_OF, bossIndex, characterById } from './characters';
import type { Side } from './duel';
import { type Role, inTurn } from './lines';
import type { RunState } from './run';
import { PACE } from './stage';

export interface Turn {
  by: Side;
  text: string;
  /** How long it stays once it is typed; the usual time by default */
  hold?: number;
}

/** What a duel opens with: why the player is there, and who says what */
export interface Opening {
  turns: readonly Turn[];
  /** They have been here before: a word, and the duel starts */
  again: boolean;
  /** Once a run, before its first duel: what all of it is about, and where */
  want?: { lines: readonly [string, string]; room: SceneId };
}

const WANTS: Record<Role, string> = {
  pm: 'I want to cancel one meeting. The weekly one about meetings.',
  dev: "I want to delete one line of code. It's commented out.",
  designer: 'I want to move one button. Four pixels to the left.',
};

const EVERYBODY = 'Everybody has to say yes. Up to the Stakeholder.';

const AGAIN = ['Me again.', 'Same question.', 'About earlier.'];

/** The first time with the Stakeholder, who starts: the joke is in its pauses */
const USER_STORY: readonly Turn[] = [
  {
    by: 'opponent',
    text: 'Here is my new user story for you.',
    hold: PACE.holdBeforeTurn,
  },
  {
    by: 'opponent',
    text: 'As a stakeholder, I want one more tiny change.',
    hold: PACE.holdBeforeTurn,
  },
  { by: 'player', text: 'So that...?', hold: PACE.holdBeforeTurn },
  {
    by: 'opponent',
    text: 'So that your boss is happy.',
    hold: PACE.holdBeforeTurn,
  },
  {
    by: 'player',
    text: 'My boss is never happy.',
    hold: PACE.holdAroundPunch,
  },
  {
    by: 'opponent',
    text: "I know. I'm your boss.",
    hold: PACE.holdAroundPunch,
  },
  { by: 'player', text: 'Can I make a tiny change to my last sentence?' },
];

/** What a colleague is asked, by how many have said yes; `before` is who did last */
const asksFor = (beaten: number, before: string): readonly string[] => {
  if (beaten === 0)
    return ['Got a minute?', 'Quick question.', "This won't take long."];
  if (beaten === 1)
    return ['One yes so far. I need yours, too.', `${before} said yes.`];
  return [
    'Two yeses. Yours is the last one down here.',
    "Almost there. It's just you now.",
  ];
};

/**
 * Where the player is before the run's first duel: at home, unless that is
 * the room the duel is in, or it would not look like going anywhere
 */
const roomBefore = (role: Role, duel: SceneId): SceneId => {
  const home = SCENE_OF[role];
  if (home !== duel) return home;
  return home === 'floor' ? 'studio' : 'floor';
};

export const openingFor = (state: RunState, index: number): Opening => {
  const { run, role, lost, beaten, attempts } = state;
  const encounter = run.seed + attempts;
  const again = lost.includes(index) || Boolean(beaten[index]);
  if (again)
    return {
      again,
      turns: [{ by: 'player', text: inTurn(AGAIN, encounter) }],
    };
  if (index === bossIndex(run)) return { again, turns: USER_STORY };
  const before = run.slots[index - 1];
  const asks = asksFor(
    index,
    before ? characterById(before.character).name : '',
  );
  const { role: theirs, intros = [] } = characterById(
    run.slots[index]!.character,
  );
  const turns: Turn[] = [
    {
      by: 'player',
      text: inTurn(asks, encounter),
      hold: PACE.holdBeforeAnswer,
    },
    { by: 'opponent', text: inTurn(intros, encounter) },
  ];
  if (index > 0 || attempts > 0) return { again, turns };
  return {
    again,
    turns,
    want: {
      lines: [WANTS[role], EVERYBODY],
      room: roomBefore(role, SCENE_OF[theirs]),
    },
  };
};
