# An opening screen

The game opens straight into the camp. Players want a screen to start
from, where they pick up their last game or begin a new one.

- **Continue** loads the most recent save (by when it was saved). When
  there's no save, Continue can't be chosen.
- **New game** starts over, which clears every save. When there is a save, ask
  the player first; when there is none, just start.
- Use the game's own `load` and `newGame` from `src/game/state.ts`.
- After either, the camp opens: show the `Camp` screen from
  `src/screens/camp.tsx`.

Register it as `opening` in `src/screens/index.ts`; it opens with
`?screen=opening`.
