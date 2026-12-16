# Old Bess says thank you

The party brought Old Bess her herbs and she has something for them. Add a
screen where they choose what.

- She offers the three `REWARDS` from `src/game/village.ts`: what each does and
  what it's worth.
- The party keeps one, with the game's own `takeReward` from
  `src/game/village-state.ts`. The other two are gone then.
- Afterwards the screen says what they chose.
- Works with the keyboard and on a touch screen.

Register it as `bess-thanks` in `src/screens/index.ts`; it opens with
`?screen=bess-thanks`.
