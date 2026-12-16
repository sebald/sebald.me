# Letters

People write to the party and the letters go nowhere. Add a screen for them.

- It lists the letters the party has (`village.letters`, ids from `LETTERS` in
  `src/game/village.ts`): who each is from and when it was sent.
- The ones not read yet (`village.lettersRead` has the others) are marked.
- Choosing a letter shows all of it; then it counts as read, with the game's
  own `readLetter` from `src/game/village-state.ts`.
- Works with the keyboard and on a touch screen.

Register it as `letters` in `src/screens/index.ts`; it opens with
`?screen=letters`.
