# Something in the reeds

The marsh is too safe. Now and then a snake should come out of the reeds, and
the player has to decide fast.

- It says what's happening (`AMBUSH.says`, in `src/game/village.ts`), and the player
  picks one of `AMBUSH.choices` before `AMBUSH.seconds` are over.
- How much time is left is shown the whole time.
- Then it says how it ended: the choice's `ends`, or `AMBUSH.late` when the time
  ran out.
- Works with the keyboard and on a touch screen.

Register it as `snake-ambush` in `src/screens/index.ts`; it opens with
`?screen=snake-ambush`.
