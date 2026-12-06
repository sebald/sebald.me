# Party tactics

In a fight, each party member acts on their own tactics, but the player can't
change them. Let the player do it from the party screen
(`src/screens/party.tsx`). Change that screen; don't add a new one.

- The player picks a member, then changes their stance (careful, balanced or
  bold) and below how much of their HP they drink a potion (0% to 90%, in
  steps of 10; 0% means never).
- Then they keep the changes, or go back without changing anything.
- Use the game's own `setTactics` from `src/game/state.ts`.
- The party list shows each member's tactics as they are now.

It opens with `?screen=party`.
