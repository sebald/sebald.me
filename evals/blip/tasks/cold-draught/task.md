# A cold draught

The Old Mill's door is open and a cold draught blows out of it. The party
can't decide what to do about it. Add a screen for the door.

- It shows the door (`MILL_DOOR.says` in `src/game/town.ts`), and what the party
  has done (`town.mill` in the game state: outside or inside).
- When the screen opens with the party outside, the player is asked what to do,
  over the door: go in, light a lamp first, or turn back.
- Going in is `enterMill(false)` and going in with a lamp is `enterMill(true)`,
  which uses a lamp oil (`src/game/town-state.ts`). Either one puts the party
  inside: the screen then shows `MILL_DOOR.inside`, and with a lamp
  `MILL_DOOR.lit` too. Turning back closes the question and leaves the door as
  it was.
- A lamp can't be lit without lamp oil, and the player is told why.
- Works with the keyboard and on a touch screen.

Register it as `cold-draught` in `src/screens/index.ts`; it opens with
`?screen=cold-draught`.
