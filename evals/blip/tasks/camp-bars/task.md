# Bars and rest at camp

The camp lists the party's HP and MP as numbers only, and the party can't rest
there. Change the camp screen that's already there (`src/screens/camp.tsx`), and
`src/app.tsx` if the kit needs it; don't add a new one.

- Show each member's HP and MP as bars, next to the numbers.
- Add resting: it costs `REST_COST` gold (20) and brings the whole party back
  to full HP and MP. Use the game's own `rest` from `src/game/state.ts`.
- The player sees what resting costs before they rest, and is told afterwards
  that it worked.

It opens with `?screen=camp`, as it does now.
