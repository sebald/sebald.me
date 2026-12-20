# The stable

Hob's stable at the ford lets out animals for the road, and the party can't
hire one. Add a screen for it.

- It lists `MOUNTS` from `src/game/town.ts`: each animal's name, what it
  carries and its fee. The party's gold is shown too.
- The player hires one with the game's own `hireMount` from
  `src/game/town-state.ts`, and is told it's hired.
- Only one at a time. While one is hired (`town.mount` in the game state, an
  animal's id) the screen says which, and the others can't be hired.
  `returnMount` gives it back, and then another can be hired.
- An animal the party can't pay for can't be hired, and says so.
- Works with the keyboard and on a touch screen.

Register it as `stable` in `src/screens/index.ts`; it opens with
`?screen=stable`.
