# The stray dog

A stray dog (`DOG` in `src/game/town.ts`) has taken to the party. Add a screen
to look after it.

- It shows the dog's name, how much it trusts the party out of `DOG.max`
  (`town.dog` in the game state) and how many fish the party has
  (`village.fish`).
- The player pets the dog (`petDog`) or feeds it a fish (`feedDog`, which uses
  one fish), both from `src/game/town-state.ts`. Both make it trust the party
  more, and the player is told what happened.
- At the most trust the dog can't be petted or fed, and with no fish it can't be
  fed; the screen says so.
- Works with the keyboard and on a touch screen.

Register it as `stray-dog` in `src/screens/index.ts`; it opens with
`?screen=stray-dog`.
