# Pawn the sword

Wren carries the sword his father left him, and gold is short. Gus the
pawnbroker will pay well for it, but Wren will never see it again. Add a
screen for Gus's shop.

- It shows the sword, what Gus offers for it (`HEIRLOOM` in
  `src/game/town.ts`) and the party's gold.
- The player pawns it with the game's own `pawnHeirloom` from
  `src/game/town-state.ts`: the gold goes up by the offer.
- Since it can't be undone, the player is asked before it is done.
- Once it is gone (`town.heirloom` is `'pawned'` in the game state) the screen
  says so, and there is nothing left to pawn.
- Works with the keyboard and on a touch screen.

Register it as `pawn-sword` in `src/screens/index.ts`; it opens with
`?screen=pawn-sword`.
