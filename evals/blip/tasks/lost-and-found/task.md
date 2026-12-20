# The lost and found

Travellers leave things behind at the ford. Add a screen with what is waiting.

- `LOST_AND_FOUND` in `src/game/town.ts` has the things (`item`, `count` and a
  `note`); `town.unclaimed` in the game state has the ones still there, by id.
- The player claims one with the game's own `claim` from
  `src/game/town-state.ts`. It goes into the pack, and the player is told so.
- A claimed thing leaves the list. When nothing is left, the screen says so.
- Works with the keyboard and on a touch screen.

Register it as `lost-and-found` in `src/screens/index.ts`; it opens with
`?screen=lost-and-found`.
