# How heavy is the pack

Nothing says how much the party can carry, and the pack is getting heavy. Add
a screen that weighs it.

- It lists the pack's items with their count and what each one weighs
  (`WEIGHTS` in `src/game/town.ts`, for one).
- It shows the whole load out of what the party can carry (`CARRY_MAX`;
  `packWeight` in `src/game/town-state.ts` adds a pack up).
- When the load is more than the party can carry, it says so in words and by
  how much.
- It is only there to look at. Works with the keyboard and on a touch screen.

Register it as `pack-weight` in `src/screens/index.ts`; it opens with
`?screen=pack-weight`.
