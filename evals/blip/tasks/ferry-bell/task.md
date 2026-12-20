# Ring the ferry bell

A bell hangs at the ferry landing and nobody can ring it. Add a screen with
the bell.

- Draw the bell in code, in the game's own blocky look: a few squares, no
  picture file. Beside it, how many times it has been rung (`town.rings` in
  the game state).
- The player rings it with B, or on a touch screen by tapping a bell in the
  corner of the screen. Each ring is counted with the game's own `ringBell`
  from `src/game/town-state.ts`, and the bell swings once for each ring and
  then hangs still again.
- Escape, or a tap on a back arrow in the corner, takes the player back to camp
  with `openScreen` from `src/game/village-state.ts`.

Register it as `ferry-bell` in `src/screens/index.ts`; it opens with
`?screen=ferry-bell`.
