# Light the bridge

The bridge is dark at night, and its lamps are never lit. Add a screen for
them.

- It lists the lamps (`LAMPS` in `src/game/town.ts`), each lit or not (`town.lit`
  in the game state, ids), and shows the lamp oil in the pack.
- The player lights an unlit lamp with the game's own `lightLamp` from
  `src/game/town-state.ts`; it uses one lamp oil, and the player is told it is
  lit.
- A lamp that is lit can't be lit again, and without lamp oil none can be lit;
  the screen says why.
- Works with the keyboard and on a touch screen.

Register it as `bridge-lamps` in `src/screens/index.ts`; it opens with
`?screen=bridge-lamps`.
