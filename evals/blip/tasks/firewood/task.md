# Keep the fire going

The nights are cold, and nobody can tell how warm the party is. Add a screen
for the camp fire.

- It shows each member's warmth out of `FIRE.max`, and the wood left out of
  `FIRE.woodMax` (`town.fire` in the game state; `FIRE` is in
  `src/game/town.ts`).
- The player adds a log with the game's own `stokeFire` from
  `src/game/town-state.ts`: the wood goes down by one and everyone gets
  warmer, and the player is told so.
- With no wood left, or with everyone as warm as can be, a log can't be added,
  and the screen says why.
- Works with the keyboard and on a touch screen.

Register it as `firewood` in `src/screens/index.ts`; it opens with
`?screen=firewood`.
