# The lock on the mill

The Old Mill is shut with a lock of three numbers. Add a screen where the player
tries to open it.

- Over the lock stands `MILL_CLUE` (in `src/game/village.ts`).
- Three wheels, each from 0 to 9; after 9 comes 0 again.
- The player tries what's set with the game's own `openMill` from
  `src/game/village-state.ts`. They see whether it opened; if not, they
  can go on trying.
- Works with the keyboard and on a touch screen.

Register it as `mill-lock` in `src/screens/index.ts`; it opens with
`?screen=mill-lock`.
