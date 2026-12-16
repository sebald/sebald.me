# Who keeps watch

Wolves come at night. Let the player decide who stays awake when.

- The night has three parts (`WATCHES` in `src/game/village.ts`). For each, the
  player chooses one of the party.
- Nobody can have two. `village.watch` has who it is now; set all three
  together with the game's own `setWatch` from
  `src/game/village-state.ts`, which refuses the same one twice.
- When it's refused, the player can see what's wrong and put it right.
- Works with the keyboard and on a touch screen.

Register it as `night-watch` in `src/screens/index.ts`; it opens with
`?screen=night-watch`.
