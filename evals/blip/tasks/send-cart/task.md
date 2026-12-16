# Send a cart ahead

The party carries everything itself. Let them send a cart to a place they've
been to.

- The player sets where it goes (one of `reached`, but not where they are), how
  many sacks it takes (1 to `CART.maxSacks`; `CART` is in
  `src/game/village.ts`), and whether it has a cover.
- What it costs is shown as they set it (`cartCost` in
  `src/game/village-state.ts`), and so is the party's gold.
- They send it with the game's own `sendCart` from the same file, and are told
  it's on its way.
- Works with the keyboard and on a touch screen.

Register it as `send-cart` in `src/screens/index.ts`; it opens with
`?screen=send-cart`.
