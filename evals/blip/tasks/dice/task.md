# A throw of the dice

Evenings at camp are long. Add a dice game where the party stakes gold.

- The player sets a stake, from 5 to 50 gold in fives, and throws. Use the
  game's own `throwDice` from `src/game/village-state.ts`: it adds or takes
  the stake and says if they won.
- The party's gold is in sight, and nobody stakes more than they have.
- Tell the player how the throw went.
- Works with the keyboard and on a touch screen.

Register it as `dice` in `src/screens/index.ts`; it opens with
`?screen=dice`.
