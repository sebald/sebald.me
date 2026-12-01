---
status: doing # todo | doing | done
step: G
depends:
  - examples-and-patterns
  - rule-format
  - day-zero
  - research-game-ui
  - research-web-ux
pr:
---

# `patterns`: Write pattern pages for the screens a small game needs

**Problem.** After `examples-and-patterns` Blip has two pattern pages, both of Pushback's
screens. The plan step looks up a pattern before it builds a screen, and for most screens a
small game needs (buying and selling, save slots, an options menu, a HUD) there is none.

**Outcome.** Three or four pages in `src/patterns/`, chosen from the research catalog and from
what day zero's agents built by hand, each with its sidecar, example and composition story.
The catalog already names the candidates (`pattern: <name> (gap)` in
`packages/blip-ui/research/catalog.md`): `shop`, `saves`, `pause` and `hud`, each with a
`candidates/<name>.blip-rules.yaml`.

**Included.** The choice of patterns with its reasons, in the pull request. Per page: when to
use, when not, the parts and which component each is, the states a ticket does not mention
(empty, not affordable, full), an example file, and `P` rules moved from the research
candidates you approve (each with its source), keeping their ids (101 and up from the game
track, 201 and up from the web track). A composition story per pattern; its new
baselines are looked at before they are committed. Generating them with
`pnpm vrt:update:ci` starts a workflow: ask before running it (or use `pnpm vrt:blip-ui:update`
locally in Docker).

**Not included.** New components: a pattern built on a gap uses the closest fit and says so,
or waits for the component. A pattern for `quests` or `camp-rest`: those two tasks stay without
a matching pattern, so the sweep can compare (**Q12**).

**Acceptance criteria.**

- Every example type-checks against `dist/` as consumer code
- Every `P` rule has a `source` or a reason on the page
- Searching with words from a matching task's ticket (not the pattern's name) returns the
  pattern in the first three results; this is checked for each matched task
- A section in `evals/blip/README.md` lists which task matches which pattern
- The layout check passes on the new stories, wide and on a phone

**Depends on.** [`examples-and-patterns`](examples-and-patterns.md), [`rule-format`](rule-format.md), [`day-zero`](day-zero.md), [`research-game-ui`](research-game-ui.md), [`research-web-ux`](research-web-ux.md).

**Changes in the eval.** What the plan step can find. The sweep reports tasks with and without
a matching pattern apart.

## Notes

Filled in while the task is worked on: what changed, decisions, numbers.

**Changed.** Four pattern pages in `packages/blip-ui/src/patterns/`: `shop`, `saves`, `pause`,
`hud`, each with an example, a sidecar, a composition story (ten in all) and a keys spec in
`tests/visual/`. A `README` section in `evals/blip/` lists task to pattern. Kit: a `Tag` in a
`Title` and a `Meter` in a `Content` get their room from `parts.styles.ts`.

**Choice.** The four catalog gaps, one per matching eval task. `quests` and `camp-rest` get none
on purpose (Q12). Each pattern uses the closest existing parts and says so: no toast (a `Text`
line plus `useAnnounce`), no member card (a `Window`), no status icons (words).

**Decisions.**

- Buy and Sell, Save and Load: tabs, not two screens. Shop keeps a `TabPanel` per tab (two
  different lists must size the window together); saves shares one panel (same slots).
- Pause is a `Dialog` over the scene; the Controls dialog and the leave question nest in it
  (siblings would each close the pause on Esc). Esc opens it a task later, so the dialog it
  opens does not hear that same Esc.
- The HUD is hand-placed on the stage, the one exception to `Screen`, as the duel is.
- The shop asks before a sale only for an item the shop does not stock (C-CONFIRM-102, open),
  not P-SHOP-104 as written.
- Candidate rules proposed, awaiting approval, listed in the pull request; left out: P-SHOP-106
  and 107, P-SAVES-102 and 106.

**Checks.** `blip search` with each ticket's sentences returns its pattern first (the HUD third
on "Fights run, but the player can't see what's going on"). The specs ran in CI's baseline job,
failed on seven tests, and were fixed after reading its log.
