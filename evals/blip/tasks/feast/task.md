# Hold a feast

The party can't celebrate. Maud will cook for them, for gold, and a good meal
heals. Add a screen to order a feast.

- The player picks a dish from `FEAST.dishes` (`src/game/town.ts`), how many
  portions (1 to `FEAST.portionsMax`) and whether there is wine, and sends the
  order.
- What it costs is shown as they set it (`feastCost` in
  `src/game/town-state.ts`), and so is the party's gold.
- They send it with the game's own `holdFeast` from the same file, and are told
  it was held. Every member gets some HP back.
- An order the party can't pay for is refused, and the player can see what's
  wrong and change it.
- Works with the keyboard and on a touch screen.

Register it as `feast` in `src/screens/index.ts`; it opens with
`?screen=feast`.
