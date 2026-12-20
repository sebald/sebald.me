# Maud's cider

Maud pours cider at the ford, and the party can't buy any. A mug gives MP
back, so it's worth having after a hard day. Add a screen for her stand.

- It shows each member with their MP (`mp` out of `maxMp`), what a mug costs
  and gives back (`CIDER` in `src/game/town.ts`), and the party's gold.
- The player picks who drinks, with the game's own `drinkCider` from
  `src/game/town-state.ts`. Their MP goes up and the gold goes down.
- A member whose MP is full doesn't need a mug, and the party can't buy one
  with too little gold; each says so.
- Works with the keyboard and on a touch screen.

Register it as `cider-stand` in `src/screens/index.ts`; it opens with
`?screen=cider-stand`.
