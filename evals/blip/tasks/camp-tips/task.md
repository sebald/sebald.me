# Turn the tips off

Players who know the game are tired of its tips, and new ones never see any.
Show a tip at camp, and let the player turn the tips off. Change the camp
screen (`src/screens/camp.tsx`); don't add a new one.

- While tips are on (`village.hints` in the game state), the camp shows the
  first of `TIPS` from `src/game/village.ts`.
- The player can turn them off and on again at camp, and can see which it is.
  Use the game's own `setHints` from `src/game/village-state.ts`.
- Works with the keyboard and on a touch screen.

It opens with `?screen=camp`, as it does now.
