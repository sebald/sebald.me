# Madame Orla's fortunes

Madame Orla tells fortunes by the ferry, and nobody can buy one. Add a screen
for her.

- It lists `FORTUNES` from `src/game/town.ts`, each with its name and price.
  The party's gold is shown too.
- The player buys one with the game's own `buyFortune` from
  `src/game/town-state.ts`, and is shown what it tells (`tells`).
- A fortune that has been told already (`town.fortunes` in the game state, ids)
  shows what it told in place of its price, and can't be bought again.
- A fortune the party can't pay for can't be bought, and says so.
- Works with the keyboard and on a touch screen.

Register it as `fortune-teller` in `src/screens/index.ts`; it opens with
`?screen=fortune-teller`.
