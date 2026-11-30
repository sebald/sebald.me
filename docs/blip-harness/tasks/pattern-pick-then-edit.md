---
status: done # todo | doing | done
step: N5 # forms and navigation
depends: [pattern-form-window, menu-title, back-action, picker-key-scope]
pr: 280
---

# `pattern-pick-then-edit`: Pattern: pick an item, then edit it

**Problem.** Save slots, party members and inventory all share a flow: choose one from a list, then change something about it. Mixing the list and the editor in one window makes two keyboard models; the review mocks showed that a list beside a form needs its own window or step.

**Outcome.** A pattern named for the flow: step one is a menu window (a titled `Picker`, Back as a `PickerItem`), step two is a form window about the chosen item (`pattern-form-window`, Back as a `Button`). Where the cursor lands after the step (on the item that was edited) is part of the pattern. Mocked as naming a save slot.

**Included.** The pattern page, example, rules, tests of the flow with the keys, where focus goes on each step.

**Not included.** Doing both steps in one window (decided against). Deleting an item (a confirm dialog is its own pattern).

**Acceptance criteria.**

- Built only from Blip components: no raw `div` with a border, no hand-written grid where a component places it; every control used as its docs say
- Checked at 1x, at 3x and on the phone (402 × 714), each by looking at it, not only by a test passing
- Its keyboard model has a test (Up and Down, Left and Right, Enter, Esc, Tab, and the wrap at the ends), and `pnpm test:game` still passes
- An MDX page (`src/patterns/<name>/<name>.mdx`) with the guidelines, a rules sidecar and its examples in `examples/`; an agent that copies the example gets a screen that follows every rule
- Design review by the user before it is merged, because it is the reference an agent will copy
- `pnpm test`, `pnpm typecheck`, `pnpm vrt:blip-ui` in Docker (asked first), a changeset, and a fresh-context review in the pull request

**Depends on.** [`pattern-form-window`](pattern-form-window.md), [`menu-title`](menu-title.md), [`back-action`](back-action.md), [`picker-key-scope`](picker-key-scope.md).

## Notes

Filled in while the task is worked on: what changed, decisions, numbers.

Decided 2026-11-22, after the design review of `TextField` (#215) and the research in [`research/forms-and-navigation.md`](../research/forms-and-navigation.md).

- 2026-11-30: built as `src/patterns/pick-then-edit/` with the example `name-a-save.tsx`: a menu window of two saves, an empty slot (disabled, with a note) and Back; Enter opens a form window titled by the save, Name (filled in, `maxLength` 12) and Locked (`['Off', 'On']`), Save and Back. Both steps keep the ScreenTitle "Saves". The menu comes back with the cursor on the edited save through the Picker's `initial` (the menu mounts again), and Save announces `Saved as …` because the menu itself says nothing. Keys in `tests/visual/pick-then-edit.spec.ts` (9 tests; without `initial` the 4 that check where the cursor lands fail). Checked by looking at 3x, 2.25 and the phone, both steps; `no-vrt-1x` like every screen story. Found on the way, in the kit, not fixed here: End in a text field whose caret is already at the end scrolls the Storybook page (the form window story does it too).
- 2026-11-30, after the first design review: the form no longer replaces the menu. The user asked for a stacked window, as RPGs do (Dragon Quest, Pokémon's bag: the parent stays in sight, its cursor held on the item, hollow in Pokémon). Built `PickerWindow` in the Picker: a window about one item with its own key layer and the focus, the list inert under it and its row's cursor held, hollow and muted (`bui-point-right-hollow`). Placed beside the menu's window at the row's height (right, then left); where neither side has room (a menu in the middle at 2.25), over the menu from under the row and from the row's name; held upright under the menu or over its lower part. Esc, a tap beside it or its Back closes it and the Picker puts the focus back on the row. `Form` now also takes the keys while the element that holds it has the focus. Locked dropped (the user: odd in a real game), the window holds Name, Save, Back. A second story with the window open, for its screenshots. 12 tests in the spec at the time.
- 2026-11-30, the user's second review: the window opens with the focus on its first control (the cursor there at once, as in Dragon Quest); the held cursor stays muted; the window always hangs from the row over the menu (its top under the row, its left at the row's name), on the wide stage too, instead of beside the menu. The menu is not read while the window is open (inert, as under a dialog): a deliberate trade, the window's title names the item.
- 2026-11-30, fresh review of the stacked version: Esc, Back and a tap in the window are proven not to reach the screen (the example takes `onLeave`, the story counts it); a window opened by a tap focuses itself, not the field, so a phone's keyboard does not pop up; the outside closes on the click, not the press; `aria-modal`; the focus goes in once, as it is first placed; a held Enter's repeats don't send the form; the `Form` passes keys on only from a `PickerWindow` that holds it. 14 tests in the spec. The first bullet above describes the first, replacing version (Locked, `Saved as …`), since dropped. The game's result score differed by 10 in one CI baseline run (5,690 against 5,680): not this PR's, restored; a follow-up for the game's screens test.
