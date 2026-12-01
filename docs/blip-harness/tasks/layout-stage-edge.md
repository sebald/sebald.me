---
status: doing # todo | doing | done
step: follow-up # of patterns (#290)
depends: [patterns]
pr:
---

# `layout-stage-edge`: The layout check sees a part the stage cuts off

**Problem.** `escapes` (`tests/visual/layout.ts`) reports a part outside the story's box and text a
clipping box cuts off, but not a part the stage cuts off: the stage hides its overflow, so a
window pushed past its edge is clipped to the stage, which lies inside the story, and the check
passes. The HUD's phone layout in `patterns` (#290) ran past the stage this way and was found by
eye, not by a test.

**Outcome.** `escapes` also reports a kit part (`data-slot`) cut off by a box that hides its
overflow, not one that scrolls: the outermost part only ("window cut by div.… by 28px"), not
every row inside it. The visual tests' every-story shots, the specs that call it and
`pnpm blip:shots` get it with no change of their own.

**Not included.** Two windows overlapping (decided: fine for now).

**Acceptance criteria.**

- A window pushed past the stage's bottom is one finding naming the window
- Rows a list scrolls out of sight, and `sr-only` text, are not findings
- No story is flagged at 720x405 (2.25), 960x540 (3) and the 402x714 phone
- A spec covers both cases (`tests/visual/layout.spec.ts`)

**Depends on.** [`patterns`](patterns.md).

## Notes

Approved by the user after #290, without the overlap check.
