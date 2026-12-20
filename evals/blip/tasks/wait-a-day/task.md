# Wait a day

Waiting at the ford is the one thing the party can't do. Add a screen to wait.

- It shows which day it is (`town.day`, from 0) and that day's weather
  (`DAYS` in `src/game/town.ts` has each day's `weather` and `news`).
- The player waits a day with the game's own `waitADay` from
  `src/game/town-state.ts`. The new day's weather and news are told to the
  player.
- After the last day in `DAYS` there is nothing more to wait for, and the
  screen says so.
- Works with the keyboard and on a touch screen.

Register it as `wait-a-day` in `src/screens/index.ts`; it opens with
`?screen=wait-a-day`.
