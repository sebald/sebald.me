# See who's in trouble

Players walk off from camp without noticing that someone is poisoned, or has
fallen. Change the camp screen (`src/screens/camp.tsx`); don't add a new one.

- Whoever has a status (`statuses`; `STATUSES` in `src/game/data.ts` has what
  each is called) is marked with it.
- Whoever is at 0 HP has fallen, and is marked as that.
- Nobody else is marked.

It opens with `?screen=camp`, as it does now. `?screen=camp&state=fallen` has both.
