---
status: doing # todo | doing | done
step: D+
depends: []
pr: 295
---

# `docs-review-components`: Fix the components', foundations' and guides' docs after the docs review

**Problem.** A review of Blip UI's docs found examples that taught the wrong thing,
pages that contradicted each other and rules the kit never wrote down: icons in a
window, a save that is named, a question that can't be undone in a plain `Dialog`,
shop and saves as a `split` screen, three window shapes where the kit has four.

**Outcome.** Every file under `packages/blip-ui/src/` except `patterns/` follows
the owner's decisions D0 to D8 and D10 (D9, the label column of settings, is another
task's), and the verified fixes of the review's part 2 are in. The patterns are
`docs-review-patterns`'s.

**What changed.**

- D0: icons live only in `Controls`. Said in Building components, IconButton,
  Controls, Window, PixelIcon, Parts and the guide, with rules C-ICON-BUTTON-2 and
  C-WINDOW-9 and C-CONTROLS-7. The Focus story no longer puts an IconButton in an
  `Actions`; the PixelIcon fix snippet and the `icon-with-label` example (a bare icon
  beside "Back") are gone; the SoundToggle example sits in `Controls`.
- D1: no naming a save. P-TEXT-FIELD-1 is settled; the Form, Button and TextField
  examples name a hero (the Form story is `NamingAHero`, its screenshots renamed).
- D2: a Confirm for what can't be undone; Parts and the Dialog Overview ask "Skip the
  intro?" with a Legend and full-size buttons; the Dialog page links Confirm; the
  `erase-save` example is now rendered (story `EraseSave`).
- D3: Screen's `split` is for a second window that shows something else; Tabs says
  both layouts; the Screen `Shop` and `BuyAndSell` stories are `Menu` and `TwoLists`
  (specs and screenshots renamed).
- D4: Back is the main Button on a screen with no Save (C-BUTTON-1, Button, Form pages).
- D5: Dialog and Confirm focus wording.
- D6: the four shapes of a window in Window, the guide, Introduction and C-WINDOW-1.
- D7, D8: Titles name the list (no `Gold: 120`, gold is a `Readout`); the bare-text
  exceptions are in C-WINDOW-5; the Stage `Fitted` example is a centred `Screen` with
  its readout in a `Window`.
- D10: no open rule is left in the components' sidecars (P-TEXT-FIELD-1 and
  C-TEXT-FIELD-1 settled); the `Rules` block lists any still-open rule apart under
  "Open questions".
- Part 2: wrong examples (Field, TextField, Stepper, Tag, Picker, Meter, Line,
  Form pages), contradictions (spacing ladders, focus ratios, colour, Content context,
  Heading), missing text (hooks, Introduction, colour tokens, props of Stage, Confirm,
  Timer, Stamp, Typewriter, Readout, Ledger, SpeechBubble), stale text.

**Skipped, and why.**

- A9 (duel and HUD placement), B6, B7, B11 (duel), B13, B14 (HUD), B15, B20, B21, C10,
  C12, C16, C19, D1x, D3x, D4x, B3, B4: pattern files, for `docs-review-patterns`.
- A11 beyond one sentence, F3 beyond the clear cases, F4 (terms before defined), F5
  (captions), F8 (Controls over the scrim, partly done in Dialog), F9: low, taste, or
  needing the owner's wording; not changed.
- C5's "whose line it is" and C-COLOUR-2's limit are reworded, not redefined.
- B16 (Legends): added where an example is a whole window that takes input; fragments
  (the Window `Default`, the Focus Overview panel) keep none by design.
- A-METER-1's `aria-hidden` question (B13) is the HUD's: give the bar a label.
- `window-menu-or-form` is not implemented; the sidecar text now describes the four
  shapes it will check.

**Needs a visual baseline update** (`pnpm vrt:update:ci`): Focus, Form, Screen (Menu,
TwoLists), Picker (ShopWares, ShopColumns), Dialog, Parts, SoundToggle, Tag Overview,
Spacing Overview, Stage Fitted.

**Follow-ups left out of the simplify pass.**

- The scrolling-list example sizes its Window by hand: a Window in a `Screen` can't
  give a Picker a scroll height. A component task.
- The colour and spacing token tables are written by hand; generating them from
  `tokens.css` is a tooling task.
- Controls' `IconButton`s need both `label` and `aria-label` even where they match
  (`aria-label` is required by the type).
- Whether yellow may also mean "the player's side" is the owner's call; the docs keep
  yellow to the cursor, the focus and the next step.
