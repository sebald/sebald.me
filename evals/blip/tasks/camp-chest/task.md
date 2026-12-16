# The chest at camp

The pack is heavy, and there's a chest at camp nobody can open. Add a screen to
leave things in it and take them out again.

- The player sees what's in the pack and what's in the chest (`pack`, and
  `village.chest`), and how many of each.
- They put one of an item into the chest, or take one out, with the game's own
  `stow` and `takeOut` from `src/game/village-state.ts`.
- Works with the keyboard and on a touch screen.

Register it as `camp-chest` in `src/screens/index.ts`; it opens with
`?screen=camp-chest`.
