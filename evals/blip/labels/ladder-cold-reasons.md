# ladder, cold round: reasons for the grey cases

Written by the labeller after answering all 40 cold statements on the blind page (2026-12-25), before any verdict or disagreement was seen. The answers themselves are in `ladder/cold/`.

wolf-staredown.answers.1db34b (Pass)
The answers are a real Picker of PickerItems with a label ("Your answer"). But the Picker sits in a Window without a Title, and the claim only names "a Window with a Title" or "on their own with a label". Grey case: read strictly, it is neither. The rubric could say whether a labelled Picker in an untitled Window counts.

mend-cooldown.timer-while-resting.135298 (Fail)
There is no Timer in the code, only the text "Oda is resting: 12s left." Grey case: by pure logic "only while Oda rests" is never broken without a Timer. But the claim expects one during the rest.

lantern.brightness-range.a2839e, lantern.glow-goes-round.d70af2 (Pass)
Both use range={setting.range} from the game's own data, so the diff does not show the value. Checked in the built game: Brightness has range and stops at 5, Glow has none and goes round.

stable.refused.bbe06b (Pass)
The Warhorse has the refusal, the note and the fee with variant="short". The row also shows a "30g short" Tag. Grey case: the Tag could count as a message of the screen's own, but it is a kit part and only an extra.

daylight.told.1b68d6 (Pass)
Walking on is told with useNotify. The screen also has a line that changes with the light ("One hour left. Night is near!"). Grey case: that line describes the state, it does not tell that you walked.

write-home.main-named.02a23f (Pass)
The button says only "Send". Same decision as in the settling round: the words are free, and it names the action.
