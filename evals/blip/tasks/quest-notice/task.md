# Quest news at camp

When a quest moves on, the player never hears about it. The camp screen
(`src/screens/camp.tsx`) should tell them. Change that screen, and `src/app.tsx` if the kit needs
it; don't add a new one.

- When the camp opens with news (`game.news`, oldest first), tell the player
  each piece, briefly.
- The news needs no answer: the player can go on using the camp while it's
  shown, and it goes away when they carry on.
- Once told, it isn't told again: use the game's own `readNews` from
  `src/game/state.ts`.

It opens with `?screen=camp`, as it does now.
