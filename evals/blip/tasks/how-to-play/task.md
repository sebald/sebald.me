# How to play

New players don't know the keys. Add a screen that shows them.

- It lists `HOW_TO_PLAY` from `src/game/village.ts`: what the player can do, and how.
  Someone with a keyboard sees the keys; someone with a finger on a phone sees
  what to tap instead.
- There's a way out, back to camp, for both: `openScreen('camp')` from
  `src/game/village-state.ts`.

Register it as `how-to-play` in `src/screens/index.ts`; it opens with
`?screen=how-to-play`.
