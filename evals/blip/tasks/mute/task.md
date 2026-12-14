# Mute the music at camp

Players want to turn the music off, and back on, from the camp, without
going to the options. Change the camp screen (`src/screens/camp.tsx`), and you may change `src/app.tsx` too; don't
add a new one.

- The M key turns the music off or on. On a phone, there's something to tap
  for it.
- The player can see whether the music is off.
- Use the game's own `setOption('muted', …)` from `src/game/state.ts`.

It opens with `?screen=camp`, as it does now.
