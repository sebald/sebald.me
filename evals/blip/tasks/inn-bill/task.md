# The inn's bill

The party has stayed at the inn, and the keeper wants paying. Add a screen with
the bill.

- It lists `BILL` from `src/game/town.ts`: each entry's label and amount, and
  the total. The party's gold is shown too.
- The player pays it all at once with the game's own `payBill` from
  `src/game/town-state.ts`, and is told it is paid. Once it is paid
  (`town.billPaid` in the game state) the screen says so, and there is nothing
  left to pay.
- With too little gold the bill can't be paid, and the screen says by how much
  the party is short.
- Works with the keyboard and on a touch screen.

Register it as `inn-bill` in `src/screens/index.ts`; it opens with
`?screen=inn-bill`.
