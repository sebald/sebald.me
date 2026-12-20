# Requests for the bard

The bard at the fire takes requests, and nobody can make one. Add a screen for
it.

- It lists `SONGS` from `src/game/town.ts`: each song's name, its mood and how
  many minutes it takes.
- The player asks for tonight's song with the game's own `requestSong` from
  `src/game/town-state.ts`. Only one song is asked for at a time: asking for
  another replaces it.
- The screen shows which song is tonight's (`town.song` in the game state, a
  song's id), or that none is asked for yet.
- Works with the keyboard and on a touch screen.

Register it as `song-requests` in `src/screens/index.ts`; it opens with
`?screen=song-requests`.
