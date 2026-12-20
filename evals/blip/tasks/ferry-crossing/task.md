# The ferry on the river

The river at the ford is empty. Add a screen with the ferry crossing it.

- Draw it in code, in the game's own blocky look: a few squares, no picture
  file.
- It crosses from the west bank to the east bank in `CROSSING.seconds` seconds
  (`CROSSING` is in `src/game/town.ts`), waits a moment, crosses back, and keeps
  on for as long as the player is on the screen.
- It's only there to look at: nothing on it can be chosen, and it covers no
  words.

Register it as `ferry-crossing` in `src/screens/index.ts`; it opens with
`?screen=ferry-crossing`.
