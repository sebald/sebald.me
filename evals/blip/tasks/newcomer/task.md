# Isa wants to come along

Nobody new ever joins the party. Isa waits at the ford and asks to.

- She says `NEWCOMER.says` (`src/game/village.ts`), and the player sees what they'd
  get: her role, level, HP and MP.
- They take her along, with the game's own `welcome` from
  `src/game/village-state.ts`, or they don't. She answers with `yes` or `no`.
- After that the player can go back to camp: `openScreen('camp')` from the same
  file.
- Works with the keyboard and on a touch screen.

Register it as `newcomer` in `src/screens/index.ts`; it opens with
`?screen=newcomer`.
