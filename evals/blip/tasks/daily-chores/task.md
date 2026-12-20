# Chores at the ford

The folk at the ford pay a few gold for odd jobs, and the party can't take
any. Add a screen with the day's chores.

- It lists `CHORES` from `src/game/town.ts`, each with its pay.
- The player does one with the game's own `doChore` from
  `src/game/town-state.ts`; the gold goes up by the pay. A chore can be done
  once a day: `town.chores` in the game state has the ones done.
- Done chores stay in the list, marked as done.
- The first chore not yet done is the one to do next, and should stand out as
  that.
- When every chore is done, the screen says so.
- Works with the keyboard and on a touch screen.

Register it as `daily-chores` in `src/screens/index.ts`; it opens with
`?screen=daily-chores`.
