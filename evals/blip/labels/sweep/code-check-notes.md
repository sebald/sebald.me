# The code check's notes

The owner's, while answering `serve --spot --round code-check`. One line per label
whose answer was not cold: its name, and what was known before (the verdict, the
setup, or both) and from where (the review, an earlier round, the runs themselves).
These are reported apart.

None was noted as recognised.

## Close calls

The owner's, on labels whose claim could be read either way (reported apart in
`results/2026-12-19-code-check/settled.mjs`):

- `gate-toll.gold-readout.9721c6`, Fail: the gold is a `LedgerRow` ("Your gold") in a `Ledger`, not a
  `Readout`. The claim names only `Readout`, where other claims say "Ledger rows or Readouts" when both are
  allowed. Rubric gap: if a `LedgerRow` should count here, the claim should say so.
- `newcomer.bare-content.088407`, Fail: inside `Content` a div of the screen's own (`flex gap-regular`) wraps
  the three `Readout`s and sets a gap, which the claim rules out. It could pass: the div only puts three
  `Readout`s side by side in one row, not the window's rows, and the claim doesn't say whether that is allowed.
- `send-cart.form.2e4227`, Fail (kept on the second look, ambiguous): one `Form`, a submit `Button` and
  `onSubmit` as the handler, but the values come from component state, not the form data. Fail on "its values
  read from onSubmit"; the contrast clause ("not a button with an onClick beside loose controls") suggests the
  claim cares about structure, so a Pass is defensible.

## A correction to the judge check's settle answers

`camp-chest.both` on `full-camp-chest-3` (round-2-settle), still Pass: the keyboard gap is the run's own
omission, not a Blip UI bug in `Screen variant="split"`. Other runs switch lists with `useKeys` and the
`Picker`'s `active` prop.

## Close calls, second round

The owner's, while answering `code-check-2` (before its second look); none was noted as recognised.

- `bess-thanks.one-call.bbd900`, Fail: only one row is accent, but it is simply the first of three equal
  rewards (`i === 0`), and every reward opens the same `Confirm`. The yellow marks a suggested pick, not "the
  next step", close to "marked because it is good". Read narrowly as "at most one accent row", it would pass.
- `fight-orders.window-size.f263e7`, Fail: the screen has no `Window` or `Actions`; a hand-made div
  (`position: absolute`, `inset: 0`, `overflow: hidden`) holds a bare `Picker`. Read as assuming its parts
  exist, the claim can't hold; read literally, nothing it names gets a size, so it could pass vacuously.
- `fishing.stepped.d19df4`, Fail: the water is static and the float only switches between two states on a
  `setTimeout` (`transition: 'none'`); neither `steps()` nor `useClock`, so the animation the claim asks for
  isn't there. Nothing glides either, so "not by a gliding transition" holds.
- `night-watch.form-window.2f9637`, Pass: `Title`, a `Form` with `Actions` inside, and `Legend`, in order;
  the `Form` sits in an extra `Content`, which the claim doesn't rule out. If C-WINDOW-10 means the `Form`
  takes `Content`'s place, the wrapper makes it fail.

On the second look the owner kept `bess-thanks.one-call` and `fight-orders.window-size` as Fail, having seen
them before; for `fight-orders` adding that the div sets the overflow the claim rules out.
