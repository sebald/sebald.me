# Options, sound and the save

Options and progress live in the browser and are still there on the next visit.

## Sub-features

- `options-names`: names under the figures
- `options-dots`: dots on taken cells, on from the start for a system that asks for more contrast
- `options-sound`: sound and music, off at first
- `save-progress`: boards in progress and resolved incidents

## How to get to it (user POV)

- Title or Pause: Options
- Keys: L for names, M for sound
- The Sound button

## Driving it with Playwright

Preconditions: none.

- **Kept after a reload.** `R play.spec.ts` changes an option at the start and looks again after the reload
- **Names and dots.** `R board.spec.ts -g "names on the board|dots"`
- **Sound.** `R sound.spec.ts`
- **A board in progress.** `R board.spec.ts -g "Continue resumes"`

## Gotchas

- The save is `localStorage['postmortem']`. Read it with `storedSave`
- `openWith` writes its save again at every load. To prove that something is kept, start with `open`
- The flows cannot hear. They check the switch and its state, not the sound
