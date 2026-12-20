# A letter home

The party can't write home, and Wren's sister is waiting for news. Add a
screen to write a letter.

- The player picks who it is for (`LETTER.to` in `src/game/town.ts`), types the
  message, up to `LETTER.max` letters, and sends it.
- Posting costs `LETTER.postage` gold. The postage and the party's gold are
  shown.
- They send it with the game's own `sendLetter` from
  `src/game/town-state.ts`, and are told it is on its way.
- A message that is empty, or a letter the party can't pay the postage for, is
  refused, and the player can see why and put it right.
- Works with the keyboard and on a touch screen.

Register it as `write-home` in `src/screens/index.ts`; it opens with
`?screen=write-home`.
