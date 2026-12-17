# How long we've been out

Players can't tell at camp how long they've been playing or when they last
saved, so they don't know if it's safe to stop. Change the camp screen
(`src/screens/camp.tsx`); don't add a new one.

- The camp shows the play time (`playtime` in the game state, in seconds).
- It shows when the game was last saved: the newest `savedAt` in `slots`.
- The place, the gold and the party stay in sight as they are.

It opens with `?screen=camp`, as it does now.
