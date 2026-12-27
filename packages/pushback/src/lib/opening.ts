import { type SceneId, SCENE_OF, bossIndex, characterById } from './characters';
import { type Role, inTurn } from './lines';
import type { RunState } from './run';

/** What a duel opens with: why the player is there, and what they walk in with */
export interface Opening {
  /** Said to the other one, who answers with an intro of their own */
  ask: string;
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

/** By how many have said yes; `before` is who did last */
const asksFor = (
  beaten: number,
  boss: boolean,
  before: string,
): readonly string[] => {
  if (boss)
    return ['Three people said yes.', "It's a small thing. It took all day."];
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
  if (again) return { again, ask: inTurn(AGAIN, encounter) };
  const before = run.slots[index - 1];
  const ask = inTurn(
    asksFor(
      index,
      index === bossIndex(run),
      before ? characterById(before.character).name : '',
    ),
    encounter,
  );
  if (index > 0 || attempts > 0) return { again, ask };
  const { role: theirs } = characterById(run.slots[index]!.character);
  return {
    again,
    ask,
    want: {
      lines: [WANTS[role], EVERYBODY],
      room: roomBefore(role, SCENE_OF[theirs]),
    },
  };
};
