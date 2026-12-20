# The fish market

The party can catch fish and has nobody to sell them to. Add a screen for the
fish market.

- It shows how many fish the party has (`village.fish`), what a fish sells for
  (`FISH.price` in `src/game/town.ts`) and the party's gold.
- The player picks how many to sell, from 1 up to all they have, and sells them
  with the game's own `sellFish` from `src/game/town-state.ts`. The gold goes
  up by the price for each, and the player is told so.
- With no fish there is nothing to sell, and the screen says so.
- Works with the keyboard and on a touch screen.

Register it as `fish-market` in `src/screens/index.ts`; it opens with
`?screen=fish-market`.
