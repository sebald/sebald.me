# Day One

The first incident teaches the game as "Ask around": the ghost floats over the screen, points at things and says one beat at a time (`DAY_ONE_BEATS`).

## Sub-features

- `dayone-walk`: every beat in order, up to the reveal
- `dayone-mistake`: a wrong move is explained until it is taken back
- `dayone-close`: the bubble is put away and called back
- `dayone-resume`: a returning player goes on at the same beat
- `dayone-restart`: a restart begins again
- `dayone-skip`: skipping opens INC-001

## How to get to it (user POV)

- Title: Start on a first visit
- Incident list: INC-000
- Its briefing: Skip Day One, in the ghost's bubble
- More: Restart incident, Skip Day One

## Driving it with Playwright

Preconditions: none.

- **The whole walk.** `R onboarding.spec.ts -g "walks a new player"`. With `EVIDENCE` it keeps a picture of each beat
- **Mistakes, closing, keys.** `R onboarding.spec.ts -g "says what is wrong|put away|by keys"`
- **Resume and restart.** `R onboarding.spec.ts -g "starts over"`
- **Skip.** `R briefing.spec.ts -g "the ghost"` and `R board.spec.ts -g "skips Day One"`. INC-001's briefing follows

## Gotchas

- Who can be picked, the X, the statements and Hint come one after the other, so most things are off at the start
- The words differ for keys and touch
- Flows that are not about Day One start INC-000 with `startDayOne`, all beats done
