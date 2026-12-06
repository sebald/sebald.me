# Talk to Maud

Talking at camp shows one sentence and that's it. Maud should actually talk to
the party. Change the camp screen that's already there (`src/screens/camp.tsx`);
don't add a new one.

- Choosing Talk starts a conversation with Maud, using `MAUD_TALK` from
  `src/game/data.ts`.
- What she says comes one sentence at a time, its letters appearing as she
  speaks. The player moves on when they're ready.
- After her last sentence, the player picks one of `MAUD_TALK.replies`, and
  Maud answers with that reply's `answer`.
- Then the player is back at camp.

It opens with `?screen=camp`, as it does now.
