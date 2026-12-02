---
status: doing # todo | doing | done
step: D+ # common component, built with the other two held back ones, by the owner's call
depends: [rule-format, manifest-props, examples-and-patterns]
pr:
---

# `notification`: Say what just happened, and let it go

**Problem.** Blip has no notification. The catalog's "Notification / Result of a transaction" gap
is the only feedback gap two tasks share (`shop`, `camp-rest`). Day zero: the shop's result was
only announced to a screen reader. Every design system has a toast.

**Held back, no longer.** `tasks/README.md` kept this gap open so gap drafts (step K) and the
sweep (step L) had it to fire on. The owner decided to build it now, with `portrait` and
`empty-state`; the README's lines say so.

**Outcome.** A message that appears for news that needs no answer ("Bought a Rope", "Saved"),
stays until the player moves on, sits away from the cursor, and is announced. Proposed name
`Notification`; the decision is the user's.

**Included.** The component, its `*.styles.ts`, an MDX page with the guidelines, its rules
sidecar, an example file, stories (`Default`, `Overview`, compositions only where they show
something new), and the tests `foundations/uniformity.test.ts` runs. The candidate rules `P-FEEDBACK-103` ("Keep a notification until the player moves
on") and `P-FEEDBACK-104` ("Keep a notification off the current row and the cursor").

**Base UI.** Built on `@base-ui/react/toast` (`Toast.Provider`, `Toast.Viewport`, `Toast.Root`, `useToastManager`), which handles the live region, the stack and the timing; Blip turns the timer off by default (`P-FEEDBACK-103`).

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

Filled in while the task is worked on: what changed, decisions, numbers.

- **API.** Three exports: `NotificationProvider` (Base UI's `Toast.Provider`, `timeout={0}`,
  `limit={1}`, no box), `Notification` (the place: a `Toast.Viewport` with one `Toast.Root` per
  message) and `useNotify()` (`notify(message)`). The name stays `Notification`, as proposed.
- **"Moves on" is concrete.** The player's next key press (any key but a lone modifier and F6) or
  tap (`pointerdown`), made after the message arrived, caught in the capture phase on `window`.
  The press that caused it is older than it (`event.timeStamp` against the arrival), so it does not
  take it away; hover and a cursor moved by the game do not count. A new `notify` replaces the
  old one. Unit tests: `notification.test.ts` (`movesOn`); behaviour: `tests/visual/notification.spec.ts`.
- **Announced once.** `notify` calls `useAnnounce` (the stage's polite region). Base UI's viewport is
  `aria-live="polite"` by default, so `Notification` sets it `off`; its root defaults to
  `role="dialog"` with `tabIndex=0`, so it is a `group` with `tabIndex=-1`. The spec counts the live
  regions that hold the words (one, polite) and finds no `alert` or `status`.
- **F6.** Base UI hijacks F6 to move the focus into the viewport, off the cursor's row. The
  capture handler stops it while a message shows (P-FEEDBACK-104).
- **Where it sits.** The `Screen`'s last child, directly under the window, one line tall even when
  empty. The top corners' Controls and the tall bar are never in its row, so it is never under
  `--bui-controls-end`; the spec measures it against the cursor's row (plus the 6 stage pixels a
  cursor needs), the window, every control and the stage, on the wide and the tall stage.
- **Motion.** `transition-[opacity,translate] duration-150 ease-bui-out`, a rise of two `--bui-px`;
  `motion-reduce:transition-none`. No exit transition (the old message is hidden at once).
- **D8 amended.** Text bare on the stage is now four kinds: ScreenTitle or title card, a one-line
  status `Text` under a window, a `Notification`, a Screen-level Readout row. In `window.mdx`,
  C-WINDOW-5, `text.mdx`, `screen.mdx` (anatomy, new C-SCREEN-7) and `stage.mdx`.
- **Rule ids.** The candidates `P-FEEDBACK-103` and `P-FEEDBACK-104` are `C-NOTIFICATION-1` and
  `C-NOTIFICATION-2` in the sidecar (a sidecar's ids carry its page's name); the sources name them.
- **Shop.** `BuyAndSell` is the example: its result line is a `Notification`, so the opening hint
  and the old `Text` are gone. The shop spec follows (a refusal leaves no message; the cursor's
  move took the one before).
