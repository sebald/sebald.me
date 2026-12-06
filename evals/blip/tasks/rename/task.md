# Rename the party

Players want to name their heroes. The party screen (`src/screens/party.tsx`)
lists the members; let the player rename them from there. Change that screen;
don't add a new one.

- The player picks a member, types a new name, and then keeps it or goes back
  without changing anything.
- A name has at most `NAME_MAX` (8) letters.
- Use the game's own `rename` from `src/game/state.ts`.
- It has to work on a phone as well as with a keyboard.

It opens with `?screen=party`.
