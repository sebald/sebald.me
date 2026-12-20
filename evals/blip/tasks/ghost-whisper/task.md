# The ghost speaks

The Mill Ghost haunts the Old Mill and says nothing. Add a screen where it
speaks.

- It says the sentences of `GHOST.says` (`src/game/town.ts`) one at a time,
  its letters appearing as it speaks. A press or a tap shows the rest of the
  sentence at once; the next one moves on.
- The letters come at the player's message speed (`options.messageSpeed`:
  slow, normal or fast); `GHOST.rates` has how many a second each one is.
- After the last sentence the player can go back to camp, with `openScreen`
  from `src/game/village-state.ts`.
- Works with the keyboard and on a touch screen.

Register it as `ghost-whisper` in `src/screens/index.ts`; it opens with
`?screen=ghost-whisper`.
