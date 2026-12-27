# Postmortem's verification map

What a player can do, how to drive it, and what proves it. Read this first, then the page of the feature you changed.

## Baseline

- The doctor passes for your port
- `R` below stands for `EVIDENCE=<folder> GAME_PORT=<port> pnpm exec playwright test -c playwright.game.config.ts --reporter=line`, and spec files for those in `tests/game/postmortem`
- Every flow starts in a fresh browser with an empty save, so flows can run side by side
- Both projects count: `desktop` plays by keys and mouse, `phone` by touch. A flow for only one of them shows as skipped in the other

## Reporting

- Name the feature's ID, the project and the evidence file
- Say what you did not drive. A skipped flow is not a passed one, and one way in does not prove another

## Features

- [Play an incident](./play-an-incident.md): from the title to the result and back
- [The board](./board.md): placing, refusals, the X and maybes, undo, statements
- [Day One](./day-one.md): the ghost shows a new player round
- [Hints](./hints.md): what the ghost shows, and the step it makes
- [Options, sound and the save](./options-and-save.md): what is kept between visits

Not mapped yet, each a spec file of its own: `accessibility` (axe on every screen), `app` (installed), `cheats`, `closing`, `erase`, `ghost-dissolve`, `ghost-lines`, `loading`, `motion`, `page`, `reading-size`, `tick-off`, `zoom`.
