# Words on the signpost

Everyone who passes the ford reads the signpost. Let the party write on it.

- What stands on it now is shown (`village.sign`), and the player can change
  it.
- There's room for 32 letters (`SIGN_MAX` in `src/game/village.ts`), and it can't
  be left empty. Use the game's own `writeSign` from
  `src/game/village-state.ts`.
- Works with the keyboard and on a touch screen.

Register it as `signpost` in `src/screens/index.ts`; it opens with
`?screen=signpost`.
