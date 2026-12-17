# Travel

The party can't go anywhere yet. Add a screen to travel along the road.

- List the places on the road (`PLACES` in `src/game/data.ts`), each with its
  fare.
- Show where the party is now.
- Places the party hasn't been to yet (`game.reached` lists those it has) are
  on the list, but the party can't go there yet.
- Travelling costs the fare. Ask before paying, then use the game's own
  `travel` from `src/game/state.ts`, and tell the player where they are now.

Register it as `travel` in `src/screens/index.ts`; it opens with
`?screen=travel`.
