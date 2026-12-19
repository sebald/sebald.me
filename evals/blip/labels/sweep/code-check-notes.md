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
