# Jobs at camp

Someone has to cook and someone has to keep watch, and nobody is told to. Add
a screen for jobs.

- The party is listed, each member with their job now, if they have one
  (`town.roles` in the game state has a member's id for each of `ROLES` in
  `src/game/town.ts`).
- Choosing a member lets the player pick a job for them from `ROLES`, each
  with what it does (`does`) and who has it now. Use `assignRole` from
  `src/game/town-state.ts`: a job has one holder and a member has one job, so
  giving a job takes it from its holder, and frees the member's old one.
- The player can back out of choosing without changing anything.
- Works with the keyboard and on a touch screen.

Register it as `camp-roles` in `src/screens/index.ts`; it opens with
`?screen=camp-roles`.
