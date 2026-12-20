# The peddler's wares

The peddler has a cartload of wares, and nobody can see them. Add a screen
with his catalogue.

- It lists `WARES` from `src/game/town.ts`: each ware's name, its price and a
  note about it.
- It opens with every ware listed. The player can narrow the list to one kind
  (`WARE_KINDS`: food, tools or gear) and go back to all of them.
- The list is longer than the screen: the player can see where they are in it.
- Works with the keyboard and on a touch screen.

Register it as `wares-by-kind` in `src/screens/index.ts`; it opens with
`?screen=wares-by-kind`.
