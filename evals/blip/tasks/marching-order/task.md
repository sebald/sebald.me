# Who walks in front

The one in front gets hit first, but the party always walks in the same order.
Change the party screen (`src/screens/party.tsx`); don't add a new one.

- Choosing a member puts them in front, with the game's own `lead` from
  `src/game/village-state.ts`; the others close up behind.
- The player can see who's in front.
- Role, level, HP and MP stay in sight as they are.

It opens with `?screen=party`, as it does now.
