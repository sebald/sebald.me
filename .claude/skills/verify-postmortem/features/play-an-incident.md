# Play an incident

A player picks an incident, reads the briefing, places everyone, names the suspect and gets the postmortem. The incident then counts as resolved.

## Sub-features

- `play-start`: Start on a first visit, Continue once there is progress
- `play-list`: the incident list with its status and filters
- `play-briefing`: the story, the cast and the target
- `play-name`: a full board doubted, the ghost's question, a wrong guess and the culprit
- `play-result`: the culprit's line, the run's numbers, sharing, the next incident

## How to get to it (user POV)

- Title: Start, Continue or Incidents
- Incident list: any open incident
- Result: Next
- Board: once everyone is in the right place the ghost asks; press a person, their portrait or their number

## Driving it with Playwright

Preconditions: none, the flow starts from an empty save.

- **The whole way.** `R play.spec.ts`. Eleven steps, `01-title` to `11-incidents-after-reload`. It names a wrong person first (`08-wrong-guess`), then the culprit (`09-named`, `10-result`), and after a reload the list says Resolved
- **Start and Continue.** `R title.spec.ts`
- **List and briefing.** `R incidents.spec.ts briefing.spec.ts`
- **The ending.** `R accuse.spec.ts`. A full board that does not fit, the question, a wrong guess, the culprit by cell, portrait and number, Undo
- **Sharing.** `R result.spec.ts`

## Gotchas

- INC-001 opens only after Day One is done or skipped, and all the others once INC-001 is resolved. `openWith` on a locked incident ends on another screen: resolve INC-001 in the save (`resolveIncident`)
- The question comes 700 ms after the last person lands, and no press counts before it: wait for `press to name them` in a person's name (`nameCulprit` does). After the culprit the wave takes 4.5 seconds, about 1 from the third incident solved on, then the reveal scene plays; a press skips ahead
- The time on the result is the game's hidden clock, so it differs between runs
