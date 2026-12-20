# The journey so far

The party has been all over the road and has no record of it. Add a screen
with the journey log.

- It lists `JOURNEY` from `src/game/town.ts`: each leg's start and end, the days
  it took and the miles.
- The log is longer than the screen: the player can scroll through it and can
  see where they are in it.
- The whole journey's days and miles are shown, added up.
- Works with the keyboard and on a touch screen.

Register it as `journey-log` in `src/screens/index.ts`; it opens with
`?screen=journey-log`.
