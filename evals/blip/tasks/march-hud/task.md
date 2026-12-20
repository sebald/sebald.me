# On the road

While the party walks, the player can't tell how the journey is going. Add a
screen to look at the day's march (`town.march` in the game state). There is
nothing to choose on it.

- The day out of the days the journey takes (`day`, `days`), the next place
  (`to`) and the miles left to it (`miles`).
- The rations left out of the most (`rations`, `rationsMax`), as a bar and
  as a number.
- When the rations are gone, it says so in words.
- Each part stays where it is for as long as the screen is up.

Register it as `march-hud` in `src/screens/index.ts`; it opens with
`?screen=march-hud`.
