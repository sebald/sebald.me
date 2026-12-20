# Staring down the wolf

A wolf blocks the road at night. It won't be fought: the party has to
out-nerve it. Add a screen for the staredown.

- Each round the wolf does something (`STAREDOWN.rounds`, its `says`, in
  `src/game/town.ts`) and the player answers with one of `STAREDOWN.choices`
  within `STAREDOWN.seconds`. How much time is left is shown the whole time.
- Each answer goes through the game's own `faceWolf` from
  `src/game/town-state.ts` (`null` when time runs out), which says whether it
  was right. The player's nerve and the wolf's (`town.staredown` in the game
  state) are both shown the whole time and change with every round.
- It ends when either side has no nerve left, or the rounds are over (then
  whoever has more nerve wins): `STAREDOWN.won` if the wolf lost, otherwise
  `STAREDOWN.lost`.
- Works with the keyboard and on a touch screen.

Register it as `wolf-staredown` in `src/screens/index.ts`; it opens with
`?screen=wolf-staredown`.
