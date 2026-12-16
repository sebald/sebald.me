# The toll at Hollow Gate

Gatekeeper Tam lets everyone through for nothing. He should ask for his toll.

- Tam says `TOLL.says` (`TOLL` is in `src/game/village.ts`).
- The party pays the `TOLL.cost` gold or turns back. The price is there to see
  before they choose, and so is the gold they have.
- Paid, Tam says `TOLL.thanks`. Use the game's own `payToll` from
  `src/game/village-state.ts`; turning back opens the camp, with
  `openScreen('camp')` from the same file.
- Works with the keyboard and on a touch screen.

Register it as `gate-toll` in `src/screens/index.ts`; it opens with
`?screen=gate-toll`.
