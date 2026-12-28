---
name: verify-postmortem
description: Play Postmortem (the lab's deduction game at /lab/postmortem) the way a player does and keep pictures as proof, on desktop and phone. Use after a change to packages/postmortem, to the Blip UI parts it uses or to its flows, and whenever someone asks whether the game still works or what a screen looks like now.
---

# Verify Postmortem

Postmortem is a web game: a floor plan, a cast and their statements. The player places everyone and names who was alone with the target. It is driven by the Playwright flows in `tests/game/postmortem`; there is no second driver. They know the game only by what a player and a screen reader get: the screen's region (`Postmortem, Board`), roles, names and the live region.

Run everything from the root of your checkout.

## Launch

```bash
PORT=3456   # any free port; other worktrees run servers too
pnpm dev --port $PORT > "${TMPDIR:-/tmp}/postmortem-$PORT.log" 2>&1 &
.claude/skills/verify-postmortem/scripts/doctor.sh $PORT
```

It is ready when the doctor exits 0; its first request compiles the page. While the server still starts, the doctor says that nothing listens: run it again. There is no seed data and no login: the save lives in the browser, and every flow starts with an empty one.

One checkout runs one `next dev`. If one is already up in yours, use its port instead of starting another.

## Doctor

```bash
.claude/skills/verify-postmortem/scripts/doctor.sh <port>
```

Reads only. It checks that the server on the port was started from this checkout, that the game answers, and that Chrome is there (Mac). Run it first whenever something looks off: a flow against another worktree's server tests that worktree's code and says nothing about it.

## Drive

The whole game in one visit, from an empty browser to a resolved incident and back after a reload:

```bash
EVIDENCE="$(mktemp -d)"; echo "$EVIDENCE"
EVIDENCE="$EVIDENCE" GAME_PORT=$PORT pnpm exec playwright test -c playwright.game.config.ts \
  tests/game/postmortem/play.spec.ts --reporter=line
```

- One feature: the spec files its page in `features/README.md` names, with `-g "<part of the title>"` for one flow
- One device: `--project=desktop` (keys and mouse, 1280 by 800) or `--project=phone` (touch, a Pixel 7)
- Everything: `tests/game/postmortem`, about 1.5 minutes

To drive something no flow covers, write a flow with the helpers of `tests/game/postmortem/game.ts`, and keep it if it guards something:

| Helper                                | What it does                                                          |
| ------------------------------------- | --------------------------------------------------------------------- |
| `arrive(page)`                        | Opens on the splash with an empty save                                |
| `open(page)`                          | Opens the title's menu, past the splash, with an empty save           |
| `openWith(page, saveWith(...steps))`  | Opens on a save built by the game's own functions (`lib/progress`)    |
| `choose(page, name)`                  | Picks a line of a menu or dialog: arrows and Enter, or a tap          |
| `press(page, target)`                 | Clicks, or taps on the phone                                          |
| `screen(page, 'Board')`               | The screen on show, by its region                                     |
| `cell(page, incident, [row, column])` | A cell of the board, counted from 1, row 1 at the back                |
| `castMember(page, name)`              | A face in the cast row                                                |
| `atRest(page)`                        | Waits until the page stopped scrolling; before measuring or a picture |
| `evidence(page, name)`                | Keeps a picture and an ARIA snapshot                                  |

## Evidence

With `EVIDENCE` set to a folder, each flow keeps its last screen there, and `play.spec.ts` keeps every step: `<folder>/<project>/<name>.png` (the whole stage) and `<name>.aria.yml` (what a screen reader gets).

- A green run is half the proof. Open the pictures and look: the flows do not see a word broken in two or a line cut off
- Show the action and what it changed, not only the last screen
- A stored change needs a second look from outside: `storedSave(page)`, or the same screen after `page.reload()`
- `openWith` is for getting deep into a run, not for the thing you prove. A flow that proves placing has to place
- Name the feature, the device and the commit with the pictures
- Never commit them. The baselines in `tests/game/__screenshots__` are something else: regenerating those needs the user's OK

Keep the folder outside `test-results`, which Playwright empties at every run.

## Cleanup

Only for a server you started yourself:

```bash
.claude/skills/verify-postmortem/scripts/doctor.sh $PORT \
  && kill $(lsof -nP -iTCP:$PORT -sTCP:LISTEN -t)
git diff AGENTS.md      # next dev may have added its own block
```

Killing the `pnpm dev` you started is not enough: the server is its child and stays on the port. The doctor makes sure that the port is this checkout's.

If that block is the only change in `AGENTS.md`, discard it with `git checkout -- AGENTS.md`. The evidence folder stays.

## Features

[features/README.md](features/README.md) says which flows cover what, how a player gets there and what trips a run up. When a change adds a way in or a new state, add it there.
