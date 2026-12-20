# Stalking the stag

Pim is stalking a Red Stag, and the player can't see how it's going. Add a
screen that shows the hunt (`town.hunt` in the game state). There is nothing
to choose on it.

- How far off the quarry is (`distance`, 0 to 10) and how much noise the party
  is making (`noise`, 0 to 10), each as a bar.
- Which way the wind blows (`wind`: toward the stag, away from it or across),
  in words.
- The arrows left (`arrows`).
- When the noise is 9 or more, or there are no arrows left, it says so in
  words.

Register it as `hunt-hud` in `src/screens/index.ts`; it opens with
`?screen=hunt-hud`.
