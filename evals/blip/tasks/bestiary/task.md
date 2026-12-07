# A bestiary

Players forget what they've fought. Add a bestiary: the foes the party has
met, so a player can look one up.

- It lists only the foes the party has met (`game.met`, ids from `ENEMIES` in
  `src/game/data.ts`); the others stay unknown.
- For the foe the player is on, show its most HP and where it's found.
- The player can type part of a name to narrow the list.

Register it as `bestiary` in `src/screens/index.ts`; it opens with
`?screen=bestiary`.
