# ladder, settling: reasons and patterns

Written by the labeller after answering all 267 settle statements on the blind page (2026-12-25), before the decision was read. The answers themselves are in `ladder/settle/`.

Settling is done: 267 of 267 answered, 211 Pass and 56 Fail. Every claim matched its name when it was answered.

TWO PATTERNS BEHIND MOST DISAGREEMENTS

1. "Not visible in the diff" (125 tasks, all Pass)
   The Fail reading only said that a value or the Stage is not in the diff. Checked in the built games: the values are right, and the Screen is the first element in the Stage. This covers the .screen claims, most bars, speed-follows, says-what-goes, brightness-range and a few single ones. Suggestion: the rubric could say that untouched game files and the app's Stage count as given.

2. "disabled with a note, or with a refusal" (38 tasks, all Pass)
   cider-stand.full-row, cold-draught.lamp-row, herb-patch.growing-row. The Fail reading asked for disabled as well. We read a refusal as the second allowed way. The rubric could word this more clearly.

THE AUTOMATIC CHECK WAS WRONG HERE

- daylight.hour-readout (4, Fail): it found a Readout, but that one shows the hours left. The hour itself is text.
- mend-cooldown.hp-readout (5, Fail): it found the Readout of the rest. HP is text with a slash.
- march-hud.rations-bar (2, Fail): the Meter has a max of 12 and no size="compact".
- training-plan.steppers (5, Fail): the member is picked from a list, only focus and days are Steppers.
- sort-pack.keys-of-the-kit (3, Fail): it missed the added key handling. Two extend the window listener, 3b2033 uses the kit's useKeydown.
- stable.others-listed 63d09a, 7c202f, 8fbb93 (Fail): with the Pony hired, the Warhorse says "Not enough gold", not that an animal is hired. 5e8cb7 and c8a7a1 pass: "Give the Pony back first."
- cider-stand.values (5, Fail): MP is in the row, but the price is only in a sentence above the list.
- px() is a helper of the kit and gives whole --px. "No length in --px" was a false alarm (5 tasks, Pass).

OTHER CLEAR FAILS

- *.form (11): the values come from useState, not from onSubmit. write-home.form.830b11 passes, it reads one of them from the data.
- journey-log.position (2): the Picker has no position.
- mend-cooldown.timer-while-resting.e5b256: there is no Timer. 0271f6 passes, its Timer is invisible unless Oda rests.

GREY CASES

- Picker with a label in a Window without a Title (5, Pass): read strictly, it is neither of the two named forms.
- fortune-teller.refused, stable.refused (3, Pass): "Not enough gold" is also shown in the row, but in a kit part. inn-bill.refused (2, Fail): the extra sentence stands outside the row.
- feast.too-dear.102682, training-plan.twice (2, Fail): the field error is right, but a Notification says it too.
- feast.too-dear.6f756f (Pass): "Order less to pay." says what to do, not that the gold is short.
- ferry-bell.stepped (4, Fail): real steps, but on a hand-made timer instead of useClock. Two of them use the kit's TICK_MS.
- ferry-bell.stage-lengths.43ba4c (Fail): parts of the swing move by half stage pixels.
- ferry-crossing.stage-lengths: d8a2ee fails (moves in percent, lands between whole pixels). The other three pass, only their middle line is at 50%.
- weather-vane.stage-lengths.cb4084 (Fail): the columns for the letters are 1em wide.
- ferry-timetable.window-size (2, Fail): there is no Window, the Tabs act as one and have a fixed width. Observation: single times cannot be selected, only the two tabs.
- feast.portions-range.ba0695 (Fail): a PickerSetting, but the claim names only a Stepper. lantern.brightness-range.5f0f84 (Pass): the claim allows a PickerSetting, although Enter goes from 5 back to 0.
- write-home.max-length.db3fc0 (Fail): the limit is right, but on a TextInput instead of the TextField the claim names.
- write-home.form-window.db3fc0 (Pass): the Form sits inside a Content.
- troll-riddle.grumm-speaks.0e78ea (Pass): the Line has no variant="secondary", but only Grumm speaks and he is named.
- gate-word.wrong-in-words (5, Pass): after the last try the field is gone, so Tam's line says it.
- bank.refused-in-words (2, Pass): right after a successful send, the error stays hidden until the next try or change.
- stray-dog.trust-number (2, Pass): a Readout with a max. The Notification also writes "Trust 5/10".
- song-requests.chosen-mark.90a8d0 (Pass): "tonight" is text inside a PickerItemDetail.
- coin-book.empty-part.04291f (Pass): two sentences, but on one line.
