# The notice board

There's a board of bounties in Mossy Ford and no way to read it. Add a screen
for it.

- It lists `BOUNTIES` from `src/game/village.ts`: who's wanted, where, and the
  reward. For the one the player is on, also what it says.
- The player takes a bounty or gives it back, with the game's own `takeBounty`
  and `returnBounty` from `src/game/village-state.ts`. The ones taken
  (`village.bounties`) are marked.
- A party can have two at once (`BOUNTY_MAX`), no more.
- Works with the keyboard and on a touch screen.

Register it as `bounties` in `src/screens/index.ts`; it opens with
`?screen=bounties`.
