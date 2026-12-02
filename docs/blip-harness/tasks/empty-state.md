---
status: doing # todo | doing | done
step: D+ # built now, by the owner's decision, not held for the sweep
depends: [rule-format, manifest-props, examples-and-patterns]
pr:
---

# `empty-state`: Say why a list is empty and what fills it

**Problem.** Blip has no empty state. Day zero: 11 of 12 `shop` and `quests` runs wrote a line of
`Text` or `Heading` for an empty list, each in its own words and place. Most design systems have
an empty state.

**Held back on purpose.** `tasks/README.md` keeps "Empty list" open so gap drafts (step K) and the
sweep (step L) have it to fire on. Start this task after the sweep; until then it is a plan.

**Outcome.** What a window shows instead of a list with no rows: a line that says why it is empty,
an optional line on what fills it, an optional action. Proposed name `Empty`; the decision is the
user's, and so is whether it is a component or a `patterns` entry over `Text`.

**Included.** The component, its `*.styles.ts`, an MDX page with the guidelines, its rules
sidecar, an example file, stories (`Default`, `Overview`, compositions only where they show
something new), and the tests `foundations/uniformity.test.ts` runs. The candidate rules `P-EMPTY-101` ("Say why a list is empty and what fills it") and
`P-EMPTY-102` ("Show the empty line instead of a Picker with no rows, so the cursor is never on
nothing").

**Base UI.** No Base UI primitive fits; plain markup, its action a Blip `Button`.

**Not included.** Illustrations (Blip ships no art). Any eval task change.

**Acceptance criteria.**

- A `Picker` with no rows can show it in its place, and the cursor is never on nothing
- Its text is read when the list is reached, and an action in it takes focus as a row would
- Follows `building-components.mdx`: named by what it does, `data-slot`, `className` merged
  last, colours from `--bui-*`, spacing by role (`foundations/spacing.mdx`), motion only as the foundations allow, no `next/*`
- `blip docs <page>` shows its props table, its example and its rules; `blip search` finds it by
  what a player would call it
- `pnpm test`, `pnpm typecheck`, `pnpm test:game` pass; `pnpm vrt:blip-ui` run in Docker, since the
  stories are new (asked first, never started in CI)
- A fresh-context review against `AGENTS.md` and `building-components.mdx`, in the pull request

**Depends on.** [`rule-format`](rule-format.md), [`manifest-props`](manifest-props.md),
[`examples-and-patterns`](examples-and-patterns.md), and the sweep ([`sweep`](sweep.md)).

**Changes in the eval.** The `empty` fixture in `shop` and `quests` should show the same empty
line in every run. Take a new baseline once it ships.

## Notes

- **Component `Empty`** (`components/empty/`), named by what it does, not a pattern: it has behaviour (a group named by the window's `Title`, described by its lines, a build-time error for a missing line or a Picker with no rows). Plain markup, no Base UI. No `variant` or `size`: a look of its own is never needed.
- **Action is a `Picker`, not a `Button`.** D6 says a menu is a `Title`, at most one `Content` line, one `Picker` in `Actions`, a `Legend`. A `Button` in `Actions` makes the window a question (C-WINDOW-11) and C-PICKER-4 keeps a menu's Back a row, never a Button. So `Empty` goes in `Actions` in the Picker's place and holds its lines and a `Picker` of one or two rows (the way on, Back). The window stays a menu. A window with no input (a log) takes lines only and no `Legend` (a readout).
- **Parts are children**: a `Text` (why), a `Text size="small"` (what fills it), the `Picker`; no new part components. Its lines start in the cursor column (8 stage pixels) and wrap at 112 `--bui-px`, so a long line never widens the window.
- **Focus and reading**: it has no keys or focus of its own; the action's `Picker` takes them as any row does. Reading: `role="group"` named by `TitleIdContext` (the window's `Title`) and `aria-describedby` set from its `Text` children in a layout effect, so the reason is read when the list is reached. No live announcement: it is what the player finds, not an event.
- **Rules**: P-EMPTY-101, P-EMPTY-102, C-EMPTY-1 to 5, A-EMPTY-1 in `empty.blip-rules.yaml`; C-PICKER-26 and a paragraph on the Picker page say to use it; the shop pattern's Sell tab (P-SHOP-4, `shop.mdx`, the example) now shows an `Empty` instead of a `Content` line over a Back-only Picker.
- **Stories**: `Default`, `Overview`, `NoQuests` (an example); `Nothing to sell` of the shop pattern changed (needs a new baseline). Spec: `tests/visual/empty.spec.ts`.
- **Not done**: `pnpm test:game` (the game is unchanged), `pnpm vrt:blip-ui` (the lead runs it). `pnpm test` fails one unrelated test, `evals/blip/rendered.test.mjs` (a browser picture, in this sandbox).
