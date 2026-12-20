# Trim the lantern

The party's lantern burns oil by the night, and players want to tune it. Add
a screen for the lantern's settings.

- `LANTERN_KINDS` in `src/game/town.ts` lists the settings in kinds (Light,
  Burn), each with the values it can have and what it starts at (`initial`).
- A change takes effect as it is made, with nothing to save. Use `setLantern`
  from `src/game/town-state.ts`; the settings are read from `town.lantern`.
- The lamp oil a night costs with the lantern as it is set is shown
  (`oilPerNight` in `src/game/town.ts`), and follows every change.
- Works with the keyboard and on a touch screen.

Register it as `lantern` in `src/screens/index.ts`; it opens with
`?screen=lantern`.
