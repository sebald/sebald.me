# Old Bess heals

Between fights, the party has nowhere to go when someone's badly hurt. Old Bess
should heal them, one at a time, for a price.

- The player sees how hurt each member is and what healing costs (`HEAL_COST`
  in `src/game/village.ts`, 15 gold each), and the gold they have.
- Choosing a member heals them to full HP, with the game's own `heal` from
  `src/game/village-state.ts`.
- Afterwards, tell the player what happened.
- Works with the keyboard and on a touch screen.

Register it as `healer` in `src/screens/index.ts`; it opens with
`?screen=healer`.
