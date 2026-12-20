# The book of coins

Gold comes and goes and nobody knows where it went. Add a screen with the
party's book of coins.

- `town.book` in the game state has what the party earned (`earned`) and spent
  (`spent`), each entry with a label and an amount in gold.
- The player can look at either, and sees the entries of that one and their
  total.
- It opens on what was earned. When one has no entries, the screen says so.
- Works with the keyboard and on a touch screen.

Register it as `coin-book` in `src/screens/index.ts`; it opens with
`?screen=coin-book`.
