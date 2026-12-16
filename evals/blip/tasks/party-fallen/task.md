# When the whole party falls

When everyone has fallen, the game just stops. It should say so and let the
player go on.

- It says that the party has fallen, where (`place`) and after how long
  (`playtime`, in seconds).
- The player can go back to the last save (the newest in `slots`), with the
  game's own `load`, or start over with `newGame`, which also clears the saves.
  Both are in `src/game/state.ts`. Either way they're at camp then:
  `openScreen('camp')` from `src/game/village-state.ts`.
- Works with the keyboard and on a touch screen.

Register it as `party-fallen` in `src/screens/index.ts`; it opens with
`?screen=party-fallen`. Look at it with `state=lost`, and with
`state=lost-unsaved` for a game that was never saved.
