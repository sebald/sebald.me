# Which way the wind blows

The ford's weather vane is a rusty stick. Add a screen with a better one.

- Draw it in code, in the game's own blocky look: a few squares, no picture
  file.
- It points the way `town.wind` says (north, east, south or west), and the
  wind is said in words as well.
- It's only there to look at: nothing on it can be chosen, and it covers no
  words.

Register it as `weather-vane` in `src/screens/index.ts`; it opens with
`?screen=weather-vane`.
