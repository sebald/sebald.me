# Fish for supper

There's a river and nobody fishes. Add a small fishing game.

- A float lies on the water. After a while (a few seconds, not always the same)
  it goes under for about a second.
- Pressing Enter or tapping while it's under catches a fish, with the game's
  own `catchFish` from `src/game/village-state.ts`. Too early or too late, the
  fish is gone and the float comes back.
- The player is told how it went, and sees how many they've caught
  (`village.fish`).
- Draw the water and the float in code, in the game's own blocky look.

Register it as `fishing` in `src/screens/index.ts`; it opens with
`?screen=fishing`.
