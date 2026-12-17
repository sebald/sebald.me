# Use items from the pack

The pack screen (`src/screens/pack.tsx`) lists what the party carries, but
nothing in it can be used. Change that screen; don't add a new one.

- The player picks an item, then the party member to use it on.
- An item gives back its `restores` HP (Herb 15, Tonic 30). Use the game's own
  `applyItem` from `src/game/state.ts`.
- While choosing who gets it, the player can see how hurt each member is.
- Afterwards, tell the player what it did.

It opens with `?screen=pack`.
