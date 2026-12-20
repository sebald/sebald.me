# The bank at Mossy Ford

Gold in the pack can be lost. The bank keeps some safe. Add a screen for it.

- It shows the party's gold and what the bank holds for them (`town.bank` in the
  game state).
- The player chooses to deposit or to withdraw, picks an amount from
  `BANK.amounts` in `src/game/town.ts` and sends it, with `deposit` or
  `withdraw` from `src/game/town-state.ts`. They are told what was done.
- A deposit of more than the party has, or a withdrawal of more than the bank
  holds, is refused, and the player can see what's wrong and change it.
- Works with the keyboard and on a touch screen.

Register it as `bank` in `src/screens/index.ts`; it opens with `?screen=bank`.
