# The smith at work

Weapons never get better. Add a screen for the smith, who improves each weapon
once.

- It lists `WEAPONS` from `src/game/village.ts`: whose each is, its strength now,
  its strength after, and the price.
- The party's gold is in sight.
- Choosing a weapon has it improved, with the game's own `improve` from
  `src/game/village-state.ts`. One done already (`village.improved`) can't
  be done again.
- Works with the keyboard and on a touch screen.

Register it as `smith` in `src/screens/index.ts`; it opens with
`?screen=smith`.
