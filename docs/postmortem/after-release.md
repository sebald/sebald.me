# Postmortem: after the release

What is planned, thought of or known to be wrong once version 1.0 is out. Nothing here is built, and nothing here is a promise. How the game works today is in [the spec](postmortem-spec.md).

Each point is one of three:

- **Decided:** the user said yes. The number is its entry on the Decision desk (see `AGENTS.md`)
- **Idea:** nobody has decided it. Ask before building
- **Fault:** it is wrong or untidy today

When a point is done or dropped, take it out here in the same pull request.

## Both games

| Point                      |                    | What                                                                                                                                                                                                                                                                                                                                                                                                                            |
| -------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shared assets              | Decided, 69 and 73 | One package for what both games share, the ghost first. The plan is in [shared-assets.md](../shared-assets.md)                                                                                                                                                                                                                                                                                                                  |
| A page frame for the games | Decided, 87        | Today a game’s page loads the site’s styles twice, from the root layout and from the game’s own sheet. A root layout of their own would save about 11 KB of CSS per game. A pull request by itself: it moves the site’s pages into a route group, so the whole site needs a test, and going between site and game becomes a full page load. Check first whether the 404 page needs a Next.js feature that is still experimental |
| One test helper            | Idea               | The site has a `kit-styles.test.ts` per game, nearly the same                                                                                                                                                                                                                                                                                                                                                                   |

## The code

`src/ui/board.tsx` is where most changes meet. Its first two steps are done: what only draws is in files of its own, and a move is one pure step (`src/lib/step.ts`). Two are left.

- **Decided (101): one place says who speaks.** The ghost can say a Day One step, a one-time line, a hint, a doubt or the ending. Which one wins follows from about eight values, and the order is spelled out again for Escape, for G and for each bubble. A small function in `src/lib` should take those values and return exactly one speaker, so the compiler reports a forgotten case and the order can be tested without a browser. Do it before the next new kind of ghost line. `reply` in `board.tsx`, a state an effect clears after each press, goes with it. About 150 lines; the risk is order and timing, so every flow with the ghost has to run.
- **Decided (101): the ending and Day One move out of the board,** each as a whole, without changing how it works. Only when something changes there anyway, since a slip in timing is easy to make and hard to see. `denied` and `flight`, reset by hand in `onMoved`, belong to this.
- **Idea: what a win means in one function.** The run, the best time, Day One’s end, “everything resolved” and the events are worked out in `onSolve` (`src/ui/postmortem.tsx`). One function in `src/lib/progress.ts` could return all of it and be tested without a browser.

## The ending’s later steps

The plan for the ending was accepted (desk 41), but only its first step is approved and built. **Each of these needs a yes of its own:**

1. **The ghost with the camera.** It drops in while the culprit makes the excuse, and takes the photo. Needs new drawings of the ghost.
2. **A second line under the photo,** what the company will say: “Officially: a thorough process”. Needs one line per incident, and room on the photo’s paper.
3. **The case wall.** Every resolved incident hangs its photo on the wall behind the title, which fills up over the game.

## New things to play

Ideas, but for the first.

- **Decided (189): a maybe in one step.** Marking a cell as an option for a person makes the hard incidents easier, but today it takes a second press on the picked face, or N, and only SEV-2 and SEV-1 have it. The user’s idea for the keyboard: Command or Ctrl and a person’s number sets that person’s maybe instead of placing them. To settle first: whether it goes on the cursor’s cell at once or picks the person as a maybe, as a number alone picks them; what a mouse and a finger get instead; and whether the browser lets go of the keys, since Command or Ctrl with a number changes its tabs. Shift and the number would be the way out.
- **Room rules.** Some Murdoku scenes add rules of their own, such as only zookeepers being allowed in habitats. Office versions: “only Uwe may enter the server room”, “nobody sits in Walter’s chair”. Each becomes a kind of rule in the engine and an optional `rules` list in the incident file, which has none today.
- **9×9 boards.** The cast has 14 people, so there are enough. Needs a board layout of its own (about 32 stage pixels per cell on a phone, a rework of the wide one), a look at the solver’s speed, and perhaps a web worker for the hints.
- **Doors as clues,** “was by the door”. Doors are only decoration today, and no statement names one.
- **An incident editor,** a tool for us to build an incident and run the solver on it. Today: a template, `pnpm postmortem:generate` and edits by hand.
- **Random or daily incidents,** on top of the generator. It runs only offline today, and every shipped incident was read and edited by hand.
- **Small idle animations,** such as Walter looking at his watch: a few frames now and then, never the whole figure bobbing, which players found distracting. Needs drawings.
- **Playing offline.** The game can be installed, but it needs the network.

## Saving on more than one device

An idea, in two steps. The save in the browser stays the default, and there is no account on sebald.me.

1. **Export and import.** Options offers “Export progress” (a file, or a short code to copy) and “Import progress”. Anonymous, no third party. Do this first.
2. **Google Drive.** Options offers “Keep progress in Google Drive”. The game signs in with Google in the browser and keeps one file in Drive’s hidden [app data folder](https://developers.google.com/workspace/drive/api/guides/appdata), which only the game can read. It asks only for `drive.appdata`, which Google rates [non-sensitive](https://developers.google.com/workspace/drive/api/guides/api-specific-auth), never for name, email or profile. No server. Needs a Google Cloud project, a consent screen and a privacy page on sebald.me.

For both:

- **Merge, never overwrite.** Resolved stays resolved, the best run of each incident wins, and the board in progress comes from the more recent save.
- **Local first.** Every change is saved in the browser at once and synced afterwards. An expired sign-in never stops play.
- **Signing out** keeps the local save. A separate “Delete cloud save” removes the file from Drive.

## Known faults in the game

None of them stops anyone from playing.

- **Turning the phone** empties Undo, closes an open hint and picks the first person again. The board stays. (Tried again on 27 December 2026.)
- **The list’s cursor:** press End, then the right arrow, and it stands on “Back to main menu”, so Enter leaves the list. (Tried again.)
- **From “Resolved” back to “All”** the cursor stands on the first resolved incident, not on the next one to play. (Tried again.)
- **The list’s window changes its width** from tab to tab on a wide screen, by up to about 80 pixels at 1280×800. (Tried again.)
- **Coming back to the list at 320 px,** the row was cut off by 9 px in one of 15 tries.
- **A phone held sideways while the game loads** shows an almost empty screen at first.
- **At 320 px,** “none!” beside “Wrong person named” sticks out of its column on the result. A shorter label would fix it, and changes the game’s words.
- **Bubbles beside the board** have no tail when they stand next to the ghost. Whether they should is open.
- **`--bui-reading` in Blip UI:** without a limit it is `1em`, so a size over 1em would be held at 1em. Nothing uses such a size today.

## Known faults on the site

- **`/lab`:** the list shows bullets beside its cards, and the cards have too little space inside at the bottom.
- **The sitemap** has neither `/lab` nor the games.
- **The home page’s headings** are out of order for a screen reader: “Notes” is a level 3, the notes under it are level 2.

## Tests that fail now and then

- `loading.spec.ts` on the dev server (`pnpm dev`). It passes against a production build, as in CI.
- `onboarding.spec.ts` and `board.spec.ts` have each failed by chance. The likely one: a flow on the phone that takes a picture while a finger is down, which a slow machine turns into a long press. Hold the clock while the finger is down.

## Never tried

- A real phone, Safari, Firefox, a real screen reader. “Phone” in every check so far was Chrome with a phone’s size and touch.
- The newer sounds, by ear: how the targets of the 29 incidents written last answer at the end.
- Whether a person finds the hard incidents fair and fun. The ratings come from the solver and from AI players.

## Only Pushback

Checked against the `pushback-2.0` branch on 27 December 2026.

- **Idea: a harder Stakeholder.** Since missed comebacks count as collected, simulated players beat him more often. Measure with `pnpm pushback:simulate` first.
- **Idea: clearer ways back and a quieter bar,** as in Postmortem.
- **Fault: Sam’s line in the role choice,** about three stickers on a laptop, does not fit his picture. New words are shown to the user first.
- **Fault: a screen reader** is not told when How to play or Pause opens, nor about the move between faces in the role choice, nor all of the ghost’s help.
- **Fault: six replies on a phone** scroll by a few pixels, though there is free room under the window.
- **On a phone held sideways in fullscreen** the replies are 21 px high, too low for a finger. The game asks to turn the phone, so this matters only if sideways play is ever offered. It would need about 32 px.
