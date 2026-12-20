# The herb patch

Pim's three plots by the ford lie unused. Add a screen to tend them.

- Each plot is empty, growing or ready (`town.patch` in the game state, in
  order). The screen shows which, and the herbs in the pack.
- The player plants a herb from the pack in an empty plot (`plantHerb`) and
  picks what has grown in a ready one (`harvestPatch`, which gives
  `PATCH.yield` herbs), both from `src/game/town-state.ts`. The player is told
  what happened.
- A plot that is growing can't be planted or picked yet, and planting needs a
  herb in the pack; the screen says what is wrong.
- Works with the keyboard and on a touch screen.

Register it as `herb-patch` in `src/screens/index.ts`; it opens with
`?screen=herb-patch`.
