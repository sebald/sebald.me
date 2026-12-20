# Accessibility options

Some players can't read the messages at the speed they come, or find the
screen shake too much. Add a screen of accessibility options.

- `ACCESS_KINDS` in `src/game/town.ts` lists the settings in kinds (Reading,
  Seeing), each with the values it can have and what a new player gets
  (`initial`).
- The player sets each one. A change takes effect as it is made, with nothing
  to save. Message speed is the game's own option (`options.messageSpeed`,
  changed with `setOption` from `src/game/state.ts`; the values are its words
  with a capital); the others are changed with `setAccess` from
  `src/game/town-state.ts` and read from `town.access`.
- The player can put the settings of the kind they are looking at back to
  their initial values.
- Works with the keyboard and on a touch screen.

Register it as `accessibility` in `src/screens/index.ts`; it opens with
`?screen=accessibility`.
