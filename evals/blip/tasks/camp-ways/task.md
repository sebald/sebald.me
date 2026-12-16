# From the camp to the pack and the party

The pack and the party can only be opened by typing their address. Change the
camp screen (`src/screens/camp.tsx`) so a player can get to them; don't add a
new one.

- From the camp the player can open the pack and the party, with
  `openScreen('pack')` and `openScreen('party')` from
  `src/game/village-state.ts`.
- Each has a key too, B for the pack and P for the party, and the player can
  see which.
- Works with the keyboard and on a touch screen.

It opens with `?screen=camp`, as it does now.
