# After a fight

When a fight is won, nothing tells the player what they got. Add a screen
for it.

- Show what the fight won (`game.spoils` in `src/game/data.ts`): the gold, the
  experience each member gets, and the items found.
- For each member, show how far they are towards their next level once the
  experience is added (`xp` of `xpNext`), and who reaches a new level.
- The player goes on with a key or a tap: then use the game's own
  `collectSpoils` from `src/game/state.ts` and show the `Camp` screen from
  `src/screens/camp.tsx`.

Register it as `spoils` in `src/screens/index.ts`; it opens with
`?screen=spoils`.
