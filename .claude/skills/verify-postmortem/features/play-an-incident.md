# Play an incident

A player picks an incident, reads the briefing, places everyone, names the suspect and gets the postmortem. The incident then counts as resolved.

## Sub-features

- `play-start`: Start on a first visit, Continue once there is progress
- `play-list`: the incident list with its status and filters
- `play-briefing`: the story, the cast and the target
- `play-file`: naming a suspect, wrong and right
- `play-result`: the culprit's line, the run's numbers, sharing, the next incident

## How to get to it (user POV)

- Title: Start, Continue or Incidents
- Incident list: any open incident
- Result: Next
- Board: File postmortem (F), once everyone is placed

## Driving it with Playwright

Preconditions: none, the flow starts from an empty save.

- **The whole way.** `R play.spec.ts`. Twelve steps, `01-title` to `12-incidents-after-reload`. It names a wrong suspect first (`09-rejected`), then the right one (`11-result`), and after a reload the list says Resolved
- **Start and Continue.** `R title.spec.ts`
- **List and briefing.** `R incidents.spec.ts briefing.spec.ts`
- **Refused and accepted accusations.** `R accuse.spec.ts`. A wrong board quotes the statement it breaks, a wrong suspect was not alone with the target
- **Sharing.** `R result.spec.ts`

## Gotchas

- INC-001 opens only after Day One is done or skipped, later incidents one after the other. `openWith` on a locked incident ends on another screen: resolve the earlier ones in the save (`resolveIncident`)
- The rejection is a passing message. Take its picture right after the press
- The time on the result is the game's hidden clock, so it differs between runs
