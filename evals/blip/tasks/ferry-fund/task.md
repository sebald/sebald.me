# The new ferry fund

Mossy Ford wants a new ferry and is collecting gold for it. Add a screen where
the party can give.

- It shows how much has been given of what is needed (`town.fund` out of
  `FUND.goal`; `FUND` is in `src/game/town.ts`) as a bar, each cell of the bar
  standing for `FUND.cell` gold. The party's gold is shown too.
- The player gives one of `FUND.gives` with the game's own `giveToFund` from
  `src/game/town-state.ts`, and is told it was given. The fund and the gold both
  change; a gift that would pass the goal is only taken up to it.
- A gift the party can't pay for can't be given, and says so. Once the goal is
  reached nothing more is taken, and the screen says so.
- Works with the keyboard and on a touch screen.

Register it as `ferry-fund` in `src/screens/index.ts`; it opens with
`?screen=ferry-fund`.
