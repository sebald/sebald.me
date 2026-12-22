# Day One

The first incident teaches the game with a checklist of twelve items, told by the ghost.

## Sub-features

- `dayone-walk`: every item in order, up to the postmortem
- `dayone-resume`: a returning player goes on at the same item
- `dayone-restart`: a restart begins the list again
- `dayone-skip`: skipping opens INC-001

## How to get to it (user POV)

- Title: Start on a first visit
- Incident list: INC-000
- Pause: Restart incident, Skip Day One

## Driving it with Playwright

Preconditions: none.

- **The whole list.** `R onboarding.spec.ts -g "walks a new player"`. The heading counts `Onboarding 1/12` to the end, and the result says `12/12 done`
- **Resume and restart.** `R onboarding.spec.ts -g "resumes|starts over"`
- **Skip.** `R board.spec.ts -g "skips Day One"`. INC-001's briefing follows

## Gotchas

- Each item waits for its own action. One done early may not count, so keep the flow's order
- The words differ for keys and touch (Move with the arrow keys, Tap one)
