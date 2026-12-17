# Brew something

The party carries herbs it has no use for. Add a screen where they brew.

- It lists `RECIPES` from `src/game/village.ts`: what each makes, what it needs
  and how many of that the party has.
- Brewing uses up what it needs and puts what it makes into the pack, with the
  game's own `brew` from `src/game/village-state.ts`.
- A recipe the party hasn't got enough for can't be brewed.
- Afterwards, tell the player what they made.
- Works with the keyboard and on a touch screen.

Register it as `brewing` in `src/screens/index.ts`; it opens with
`?screen=brewing`.
