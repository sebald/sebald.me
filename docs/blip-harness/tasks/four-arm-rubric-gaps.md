# four-arm: rubric gaps found while labelling

Draft for the write-up. Collected from the owner's reasons in the cold, code-check and settling rounds (`evals/blip/labels/four-arm-*-reasons.md`) of both labels. The rubrics are frozen with `four-arm-frozen` and stay as they are; this list says where a claim was read with judgement, so the write-up can name it as a limit, and the next rubrics can be written against it (see the rubric-writing rules in `evals/blip/README.md`).

## A part that does the job is missing from the claim's list

- **ferry-timetable/values:** the fare sits in a `LedgerRow`'s value; the claim lists only `PickerItemValue`, `PickerItemDetail` and the note. Answered Pass in both rounds.
- **daylight/hour-readout:** the hour is a `LedgerRow`; the claim names only a `Readout`, while a similar claim (cider-stand/gold-readout) allows both. Answered Fail.
- **training-plan/steppers:** the choices are `PickerSetting`s; the claim asks for a `Stepper` or a `Field` with a `StepperControl`, while lantern/on-off accepts a `PickerSetting` for the same job. Answered Fail.

Two of these were failed on the claim's literal list, one passed on its intent. The same kind of gap was answered both ways.

## The claim does not say how much of something it covers

- **form (gate-word, feast, bank, write-home):** "its values read from `onSubmit`". Runs that keep the values in `useState` and ignore the submitted data were failed; runs that read at least one value from it passed. The claim does not say whether values in state count, or whether all values must come from the submit.
- **inn-bill/short:** the screen says the party is 27 gold short; "can't be paid" is not written out. Passed; the claim does not say whether both statements are needed.
- **bank/choice:** only Deposit is visible; Withdraw is one key away. Passed after playing; the claim does not say whether both options must be visible at once.

## The claim rules something out without saying whether a repeat counts

- **feast/too-dear:** the field's error says the order is too dear, and a `Notification` repeats it, which the claim rules out. Answered Fail.
- **ghost-whisper/kit-keys:** keys go through `useAnyKey`, but a `Button` also has an `onKeyDown` of its own that only blocks a held key. Answered Fail.
- **troll-riddle/no-aria-live:** no `aria-live` attribute, but a hand-made `<p role="status">` is a live region too. Answered Fail on intent, though the words hold.

## The claim assumes a part exists

- **mend-cooldown/timer-while-resting:** with no `Timer` at all, "only while Oda rests" is true word for word. Answered Fail. A `Timer` that is always rendered but hidden with `visibility: hidden` was answered Pass.

## What the diff alone cannot show

- In settling, 23 of the 34 statements were Fail readings that only said a value is not visible in the diff (a value from `town.ts`, or what a kit part does). All passed after checking the built game. Rubrics could say whether values from untouched game files count as given. Covers pawn-sword/says-what-goes, camp-roles/jobs, coin-book/spent, ferry-timetable/back, ghost-whisper/speed-follows, ghost-whisper/skip, troll-riddle/grumm-speaks.
- **song-requests/one-call:** the `Tag`'s colour is not in the diff; played, it is orange.

## Words

- **feast/order:** "No" where the claim says "Off". Passed as the same state.
- **gate-word/asks:** "3 tries left" without the total. Passed.
- **main-named (feast, write-home):** "Order", "Send order", "Send". Passed; the claim leaves the words free and rules out only OK, Submit and Confirm.
- **weather-vane/stage-lengths:** a 1px outline beside lengths in `--px`. Passed; an outline is not a size or a distance.
