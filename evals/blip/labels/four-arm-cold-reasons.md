# four-arm and four-arm-5-6, cold round: reasons for the grey cases

Written by the labeller after answering all 80 cold statements on the mixed, blind page (2026-12-22). Names are the page's mixed names, which don't say which label a statement comes from. The answers themselves are in each label's `cold/` files.

6f6d35.ferry-timetable.values (Pass)
The fare is the value of a LedgerRow ("6:30 ..... 4 gold"), so it sits in the kit row's own part. It is not a styled span and not run into the time. Grey case: the claim lists only PickerItemValue, PickerItemDetail and note, so a strict reading would fail it. Rubric gap: LedgerRow could be added to that list (the missing Picker is already covered by right-part).

d07ac1.mend-cooldown.timer-while-resting (Fail)
There is no Timer on the screen at all; the rest is only counted down in text ("Oda rests: 11s left."). The claim assumes a Timer exists, so it can't hold without one. Grey case: "only while Oda rests" is technically true if a Timer never appears.

c034fa.song-requests.one-call (Pass)
No row is accent, so "at most one" holds. The chosen song gets a plain "Tonight" Tag, which is orange when played, not yellow. Grey case: the diff alone doesn't show the Tag's colour.

0ec6bb.ferry-fund.fund-bar (Pass)
The bar is the kit's Meter with a whole value and no className or style of its own. Its max is worked out (FUND.goal / FUND.cell), so the diff doesn't show the number. Played, it has 10 cells, which is within the limit.

4595a6.ferry-crossing.hard-edges (Pass)
The ferry itself is made of flat, square blocks. There is a repeating-linear-gradient in the scene, but it is on the river and shows as hard stripes. Grey case: it would only matter if "the ferry" meant the whole picture and the stripes were soft.

ebe4af.lantern.on-off (Pass)
Both settings are Steppers that take their values from the game's data, so Off and On don't appear in the diff. Played, Snuff at dawn and Oil saver both show "Off". I did not step them to "On".
