# Make room in the pack

Nothing can be thrown away, so the pack fills with rope. Change the pack screen
(`src/screens/pack.tsx`); don't add a new one.

- The player can drop what they don't want. Use the game's own `dropItem` from
  `src/game/village-state.ts`: it drops all the party has of an item,
  and it doesn't come back.
- What each item is and how many there are stays in sight.
- Works with the keyboard and on a touch screen.

It opens with `?screen=pack`, as it does now.
