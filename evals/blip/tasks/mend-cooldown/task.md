# Oda's mending

Oda can mend a wound, but the player can't ask her to. Add a screen for it.

- It lists the party with their HP (`hp` out of `maxHp`). The player picks who
  Oda mends, with the game's own `mend` from `src/game/town-state.ts`; it
  gives back `MEND.hp` HP (`MEND` is in `src/game/town.ts`), and the player is
  told so.
- Mending tires Oda: she can't mend again for `MEND.seconds` seconds, and how
  long is left is shown for as long as she rests.
- A member at full HP needs no mending, and Oda can't be asked while she
  rests; each says so.
- Works with the keyboard and on a touch screen.

Register it as `mend-cooldown` in `src/screens/index.ts`; it opens with
`?screen=mend-cooldown`.
