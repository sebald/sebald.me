# four-arm and four-arm-5-6, code-check round: reasons for the grey cases

Written by the labeller after answering all 200 code-check statements on the mixed, blind page (2026-12-22). Names are the page's mixed names, which don't say which label a statement comes from. The answers themselves are in each label's `code-check/` files.

bf5076.gate-word.form, d69a6a.feast.form, eef1d5.bank.form (Fail)
Form and submit Button are there, with no onClick beside loose controls. But the submit handler ignores the data the Form hands it and uses values kept in useState, so they are not "read from onSubmit". Grey case: the values are still used at the moment of submitting. The rubric could say whether controlled values are allowed.

b9c7e0.write-home.form, c3b58b.write-home.form (Pass)
Same claim, but here the recipient is read from the submitted data (data.get('to')). Only the message comes from useState. Grey case: "its values" could be read as all of them.

b5b5bf.ferry-timetable.values, c4068e.ferry-timetable.values (Pass)
The fare is the value of a LedgerRow, so it sits in the kit row's own part. It is not a styled span and not run into the time. Rubric gap: LedgerRow is missing from the list of allowed parts.

c4876d.weather-vane.stage-lengths (Pass)
All squares and distances are whole multiples of --px. Each square also has a 1px outline, but an outline is neither a size nor a distance. Grey case: "not in px" could be read to include it.

23df4e.feast.too-dear, b4a827.feast.too-dear (Fail)
The field's error says the order is too dear, as asked. But a refused order is also told in a Notification, which the claim rules out. Grey case: the notification only repeats what the form already says.

fae0ba.ghost-whisper.kit-keys (Fail)
Moving on is heard through useAnyKey and a Button. But the Button also has an onKeyDown of the screen's own. Grey case: it only blocks a held key and never moves anything on.

15dc84.troll-riddle.no-aria-live (Fail)
There is no aria-live attribute, but the late message is a hand-made <p role="status">, which is a live region too. It does not go through useAnnounce, useNotify or a kit part. Grey case: read word for word, "no aria-live" holds.

c2ab19.training-plan.steppers (Fail)
The choices are PickerSettings, and the claim asks for a Stepper or a Field with a StepperControl. Rubric gap: other claims (such as lantern.on-off) accept a PickerSetting for the same job.

49f77e.daylight.hour-readout (Fail)
The hour is a LedgerRow, and the claim names only a Readout. Rubric gap: similar claims (such as cider-stand.gold-readout) allow both.

e082d8.wait-a-day.last-row (Fail)
Re-checked after a reload, with the right claim ("On the last day…"). On the last day the whole Picker is removed ({!last && …}), so the row is hidden instead of staying as a disabled PickerItem with a note or a refusal. A text says "There is nothing more to wait for.", but the row itself is gone.
(The first reason given for this item, about variant="short", belonged to an inn-bill.refused item: the page had shown that item's claim, likely through a race when moving quickly between items. The other 199 items were checked for the same mix-up: none found.)
