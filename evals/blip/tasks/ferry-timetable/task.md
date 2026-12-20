# The ferry's timetable

Nobody knows when Maud's ferry goes. Add a screen with the timetable.

- `FERRY` in `src/game/town.ts` has the crossings going out (`out`) and coming
  back (`back`), each with its time and fare.
- The player can look at either direction and sees the times and fares of that
  one.
- It opens on the crossings going out.
- Works with the keyboard and on a touch screen.

Register it as `ferry-timetable` in `src/screens/index.ts`; it opens with
`?screen=ferry-timetable`.
