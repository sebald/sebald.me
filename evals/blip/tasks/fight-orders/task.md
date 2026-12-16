# Give orders in a fight

When it's a member's turn in a fight, the player can't tell them what to do.
Add a screen for it.

- It says whose turn it is (`fight.turn` in the game state, a member's id), with
  their HP and MP.
- The player gives one of `ORDERS` from `src/game/village.ts`: what each does and
  the MP it takes. Use the game's own `giveOrder` from
  `src/game/village-state.ts`; then it's the next member's turn.
- An order that takes more MP than they have can't be given.
- Works with the keyboard and on a touch screen.

Register it as `fight-orders` in `src/screens/index.ts`; it opens with
`?screen=fight-orders`.
