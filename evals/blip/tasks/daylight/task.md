# How much daylight is left

The party walks on until it's dark, and then it is too late. Add a screen that
shows the day wearing on.

- It shows the hour (`town.dusk.hour`, on a 24 hour clock) and how many hours
  of daylight are left before sunset (`sunset`), as a bar.
- The player walks on for an hour with the game's own `walkOn` from
  `src/game/town-state.ts`: the hour goes up by one, and the player is told.
- When one hour is left, the screen warns of it. When the sun is down it says
  it is night, and walking on is refused.
- Works with the keyboard and on a touch screen.

Register it as `daylight` in `src/screens/index.ts`; it opens with
`?screen=daylight`.
