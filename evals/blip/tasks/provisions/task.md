# Stock up

Buying one herb at a time takes forever. Maud sells from her shed in bulk: let
the player say how many of each they want and buy it all at once.

- For each of `PROVISIONS` (`src/game/village.ts`): the price of one, and how many to
  buy, 0 to 5 (`PROVISION_MAX`).
- What it all costs is shown as they set it (`provisionsCost` in
  `src/game/village-state.ts`), and so is the party's gold.
- They buy it all with the game's own `buyProvisions` from the same file, and
  are told what they spent.
- Works with the keyboard and on a touch screen.

Register it as `provisions` in `src/screens/index.ts`; it opens with
`?screen=provisions`.
