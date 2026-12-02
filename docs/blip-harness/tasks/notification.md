---
status: doing # todo | doing | done
step: D+ # common component, built with the other two held back ones, by the owner's call
depends: [rule-format, manifest-props, examples-and-patterns]
pr: 297
---

# `notification`: Say what just happened, and let it go

**Problem.** Blip has no notification. The catalog's "Notification / Result of a transaction" gap
is the only feedback gap two tasks share (`shop`, `camp-rest`). Day zero: the shop's result was
only announced to a screen reader. Every design system has a toast.

**Outcome.** A message that appears for news that needs no answer ("Bought a Rope", "Saved"),
stays until the player moves on, sits away from the cursor, and is announced. Name: `Notification`
(the owner took the proposed one).

**Included.** The component, its `*.styles.ts`, an MDX page with the guidelines, its rules
sidecar, an example file, stories (`Default`, `Overview`, compositions only where they show
something new), and the tests `foundations/uniformity.test.ts` runs. The candidate rules `C-NOTIFICATION-1` ("Keep a notification until the player moves
on") and `C-NOTIFICATION-2` ("Keep a notification off the current row and the cursor").

**Base UI.** Not used, a deviation from the first plan (`@base-ui/react/toast`): the Toast needed an override for its live region, role, focus, swipe, timer, limit and F6, so plain markup is simpler. The provider holds one message; the player's next key or tap is the kit's `useAnyKey`.

**Not included.** A queue manager beyond showing the latest. Errors that need an answer (`Confirm`).
Any eval task change.

**Acceptance criteria.**

- Announced through `useAnnounce`, polite, once; no timer the player can't stop
- Never over the focused row or the cursor, on the wide and the tall stage
- Its arrival follows the motion foundations (a UI element: a transition, at most 300 ms; none with
  reduced motion)
- Follows `building-components.mdx`: named by what it does, `data-slot`, `className` merged
  last, colours from `--bui-*`, spacing by role (`foundations/spacing.mdx`), motion only as the foundations allow, no `next/*`
- `blip docs <page>` shows its props table, its example and its rules; `blip search` finds it by
  what a player would call it
- `pnpm test`, `pnpm typecheck`, `pnpm test:game` pass; `pnpm vrt:blip-ui` run in Docker, since the
  stories are new (asked first, never started in CI)
- A fresh-context review against `AGENTS.md` and `building-components.mdx`, in the pull request

**Depends on.** [`rule-format`](rule-format.md), [`manifest-props`](manifest-props.md),
[`examples-and-patterns`](examples-and-patterns.md), and the sweep ([`sweep`](sweep.md)).

**Changes in the eval.** `shop` and `camp-rest` should show their result on screen as well as
announcing it. Take a new baseline once it ships.

## Notes

- **D8 amended.** Text bare on the stage is four kinds: ScreenTitle or title card, a one-line
  status `Text` under a window, a `Notification`, a Screen-level Readout row (`window.mdx`,
  C-WINDOW-5, `text.mdx`, `screen.mdx` with C-SCREEN-7, `stage.mdx`).
- **Rule ids.** The candidates `P-FEEDBACK-103` and `P-FEEDBACK-104` are `C-NOTIFICATION-1` and
  `-2` (a sidecar's ids carry its page's name).
- **Base UI dropped** (see above). A tap clears on its click, as `useAnyKey` counts it.
- **Shop.** `BuyAndSell` is the example: its result line is a `Notification`; the opening hint is
  gone, and a refused buy leaves no message (the row says why).
