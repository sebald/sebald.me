---
status: done # todo | doing | done
step: H # for the article (2026-12-15)
depends: [eval-design]
pr:
---

# `sweep-tasks`: Thirty new eval tasks for the sweep, written and frozen before the reviewer is tuned

**Problem.** The eval has 16 tasks, and the rounds so far use 10. The interval is a bootstrap
over tasks, so its width comes from the number of tasks, not repetitions: `eval-power` had 10
tasks × 10 repetitions and still spanned 45 pp. The sweep needs 40 tasks
(owner, 2026-12-16, after the power check: `node evals/blip/power.mjs`). Tasks written after the
reviewer is tuned could be fitted to them.

**Outcome.** Thirty new tasks in `evals/blip/tasks/<name>/` (`task.md`, `rubric.json`), each a
change to _Ford_ like the existing ones, committed and frozen before the reviewer is tuned. With
the 10 of `eval-design`, 40 tasks for the sweep.

**Included.**

- Before writing: why `rename` is 77 pp behind with the CLI in `eval-design-3`, docs that mislead
  or a rubric that is off.
- Thirty tasks that lean towards rules tagged `web: contradicts` ([`web-tags`](web-tags.md)): a
  focus that a web default would draw as an outline, a choice that tempts a yellow button, a
  list in a window, motion on navigation. Still features a player asks for, not rule quizzes.
- At least one kit statement on rules tagged `aligns` in most of them (owner, 2026-12-16). The past
  rounds had 11, in 6 of 10 tasks, too few to tell whether `contradicts` rules fail more or gain
  more ([`web-tags`](web-tags.md)). What counts is the group `web-tags.mjs --dry` puts it in: every
  rule the statement names is `aligns`.
- These 30 alone decide the sweep ([`sweep`](sweep.md)), so none is modelled on an example in
  Blip's docs, least of all the ones added after `eval-design-3` (`give-a-charm`,
  `pick-a-reply`). A task that comes out with an example's steps is replaced before the freeze.
- Rubrics written the way `eval-design` left them: structural statements as code checks
  (`check: <id>` in `lib/checks.mjs`), the rest for the judge.
- A pilot: each task once with `no-cli` and once with `cli`, to catch a broken template or an
  unreadable task. Pilot runs are not part of any decision.
- The power check again on the pilot, read for the spread only, not for who leads.
- The freeze: the rubrics' hash recorded in the sweep's rule.

**Not included.** Changing the existing 10 tasks. Tuning a task after it is frozen (a broken
one is replaced and the replacement recorded, before the sweep runs).

**Acceptance criteria.**

- Thirty tasks, each with a passing pilot run that builds
- At least 18 touch a rule tagged `contradicts`
- At least 20 have a kit statement grouped `aligns` (`node evals/blip/web-tags.mjs <label> --dry`)
- Each new code check has a unit test
- The commit that freezes them comes before the first commit of `reviewer`'s tuning

**Depends on.** [`eval-design`](eval-design.md) (the rubric format with code checks).

**Changes in the eval.** The sweep's task set ([`sweep`](sweep.md)).

## Notes

**Why `rename` was 77 pp behind with the CLI (read before writing).** The docs' index, not the
rubric. Without the CLI, agents listed the docs folder, saw `pick-then-edit` and built from it. With
the CLI they opened `blip`'s index and cut it at 40 or 50 lines; the patterns stood below that
(`pick-then-edit` on line 65), so four of five read component pages instead and put the form in the
list's place or in a `Dialog`. The one that opened the pattern passed every statement. #356 has moved
the patterns to the top of the index since, so there is nothing more to fix; the sweep will show
whether it helps.

**The thirty** (`SWEEP_TASKS` in `evals/blip/lib/rule.mjs`). Eight change a screen that is there, 22
add one. All are things a player would ask for. They need data the template didn't have:
`src/game/village.ts`, `src/game/village-state.ts`, two fixtures, and one field in the game's state.
No screen of the template changed, so the older tasks start from what they always did.

**Counts, by `web-tags`' own grouping.** 30 of 30 have a kit statement grouped `aligns` (20 asked
for), and 30 of 30 one grouped `contradicts` besides `no-own-text`, which is repeated in many tasks
(18 asked for). So the thirty lean further than planned: 53% of their kit statements are
`contradicts`, against 17% of the rules. What that does to the claim is in [`sweep`](sweep.md),
"What a win means".

**The gate names one main part per task.** A part with a statement of its own isn't in `kit` as
well: missing it would count twice, once as the statement and once as a 0 for the run. The same
reason took `PickerWindow` out of two older tasks' gates.

**The checks.** 39 new ones in `lib/checks.mjs`, each with a case that passes and one that fails. The
new tasks use `picker-rows`, not `picker-placed`: the older check wants two rows written out, so it
fails a correct list made with one `map`. It stays as it is, since past results rest on it.

**Tried before any agent ran.** Ten of the thirty (`healer`, `night-watch`, `camp-chest`, `letters`,
`send-cart`, `snake-ambush`, `how-to-play`, `party-fallen`, `campfire`, `camp-tips`) were built by
hand from the docs in a copy of the template. They type-check, build, render wide and on the phone,
have no `validate` finding and pass their code checks. That shows the checks can be met, not that the
judge reads the other statements as meant; the pilot shows that. One statement went because correct
work could be judged either way (where the `Timer` stands).

**The pilot's first half (2026-12-16): 60 runs, the free checks, no judge.** `no-cli` and `cli`, one
run per task, $8.20. All 60 finished, built and rendered. One run each says nothing about who leads;
it was read for faults in the setup, and found these:

- **Eight tasks scored 0 in both setups before anything else was read.** Five because of the kit:
  stacked `Stepper`s shared their touch targets (35 px each) and a closed `Tab` answered to 31
  (`mill-lock`, `night-watch`, `provisions`, `send-cart`, `camp-chest`). One because of the
  measurement alone (`dice`): the rendered pass read the box a control draws, not what answers to a
  touch. Two because a title of over 17 characters, the length T-TEXT-1 allows, ran off the phone
  (`bess-thanks`, `party-fallen`). The kit is fixed in a pull request of its own; the rendered pass
  now measures what a touch reaches, and leaves disabled controls out.
- **`window-size` and `bare-content` failed a screen with no window**, a miss other statements count.
  They read only the windows there are. `smith` had no statement asking for the window, so it got
  `right-part`. `deeds` and `bounties` have none either: a missing window costs nothing there.
- **Four statements asked for more than the rules or the ticket do.** `send-cart/cost-readout` takes
  `Ledger` rows, as its text said; `drop-items/items-picker` takes a list with a `label` and no
  window (C-PICKER-12); `deeds/tag-plain` became `mark-part`, a `Tag` or the row's own value;
  `drop-items/told`, `marching-order/told` and `told-short` are gone, as no ticket asks for a message.

All decided after seeing the runs. They take back seven of `no-cli`'s failures
and eight of `cli`'s, and `smith/right-part` adds one to each.

**Did the same measurement spoil `eval-design-3`?** No. Two of its 30 zeros had a small target (the
kit's small `Button`, in `mute`), and both lack the `IconToggle` that task's gate asks for as well; its lead is the same without the
requirement. But 13 of the 30 (9 `cli`, 4 `no-cli`) came from the gate that asked for `PickerWindow` in `rename` and
`use-items`, taken out since ([`eval-design`](eval-design.md)). With today's gates the same runs read
+19 pp (about −3 to +41) instead of +10 (−18 to +38): still no win, and worked out after the result,
so the committed decision stands.

**The eight run again on the fixed kit (`sweep-pilot-fixed`, 16 runs, $2.48, no judge).** All 16
finished, built and rendered, no small target. One still scores 0: `cli/camp-chest`, whose title of
17 characters ran off the phone. The kit's fault again: inside a `Screen` the title had the room
within the padding, not the stage's width its limit is worked out for. Fixed since; the same run
rebuilt on that kit is clean, so it isn't run again. Code checks: `no-cli` 36 pass and 13 fail,
`cli` 42 and 7. One run each, so no lead to read from it.

**The owner's reading, first part (2026-12-16): 25 answers, applied.** A statement used in several
tasks takes one answer.

- **Dropped, six:** `camp-clock/never-saved`, `camp-ailing/not-faded`, `question-placed` (in
  `drop-items` and `bess-thanks`), `marching-order/mark-said`, `how-to-play/input-kind`,
  `letters/dates`. No rule asks for it, or another statement says it already. 207 kit statements are
  left.
- **Loosened to what the rule says, fourteen:** `camp-ways/both-ways`, `camp-tips/tip-text`,
  `drop-items/items-picker`, `marching-order/cursor-kept`, `bounties/says-note`, `fishing/still`,
  `gate-toll/right-part` (its gate takes a `Button` too), `healer/not-hurt`, `smith/done-already`,
  `how-to-play/rows`, `letters/tag-plain`, `letters/read-in`, `send-cart/too-dear`, and `window-size`
  in eight tasks.
- **Kept, five.** For `no-own-text`, Blip still needs a rule about bold and italic.

Five of the checks went with it and four came (`answers`, `unavailable`, `listed`, `unread-mark`).
Three of the four hand what code can't tell to the judge. On the pilot's runs no loosened code check changes its verdict.
The groups hold: 29 of 30 tasks have an `aligns` statement and 30 a `contradicts` one.

**Second part, the same day: 38 more answers, applied.** 63 of 186 different statements are decided.

- **Loosened, two:** `gate-toll/values` and `gate-toll/refused`, which still asked for a row though two
  `Button`s pass as the answers. The words above the buttons may name the price, and a disabled
  `Button` with its reason next to it is a refusal (A-BUTTON-1). Their checks, `price-said` and
  `refused-answer`, leave the words to the judge. Both pilot runs keep their verdicts.
- **Kept, 36.** Nine of them now cite the rule that backs them: C-WINDOW-1 in seven `right-part`s and
  `member-sheet/named`, P-FORM-WINDOW-1 in `dice/throw-named`.

**`no-own-text` asks only what it says.** Its check also failed upper and lower case, letter spacing,
`<u>` and `<mark>`, which neither the statement nor a rule names; the owner had them taken out. None of
576 past runs failed for these alone. It reads F-TEXT-3 now (bold and italic, #366), and cites it.

**Third part, the same day: 84 more answers, all "keep".** 147 of 186 are decided.

**The last 39: the review is done.** Nine kit statements stay. The other 30 check the ticket (`feature`),
need no rule, and zero a run when they fail, so each was compared with its ticket. 24 stay, six asked
for more than the ticket and are loosened: `camp-clock/shown` and `party-fallen/fallen` (a time
without its seconds), `bess-thanks/rewards` (the worth in the row's `note`), `fight-orders/orders`
(the MP there too, so it is read from the code), `smith/weapons` and `learn-skills/list` (done
already, said in place of the price). Decided after seeing the pilot, where by my reading, not the
judge's, the old wording would have zeroed seven runs, five `cli` and two `no-cli`.

**The judge on the pilot (2026-12-17).** The 44 runs of the first half and the 16 run again, 60 in
all, $3.97, every one of the 167 questions answered
([results](../../../evals/blip/results/2026-12-17-sweep-pilot-judged/summary.md)). Read for faults,
not for who leads. It found two:

- **`usesKit` gave correct work a 0.** It asked for a Blip tag on the changed lines even when the task
  names its parts in `kit`. A mark inside a row that is there already adds none, so nine of the 60 runs
  scored 0 for it: both setups in `camp-ailing`, `camp-clock`, `campfire` and `marching-order`, and
  `no-cli/deeds`. Now only a task without `kit` asks for it. `no-cli` goes from 52 to 64 on average and
  `cli` from 67 to 79, so the fix favours neither. No run of an earlier round changes on any measure.
- **`send-cart/cart` can't be seen in a screenshot.** It asks what can be set, but a row shows only the
  value it stands on, and its arrows only with the cursor on it. `cli` passed and `no-cli` failed on
  that alone. It is read from the code now, and judged again ($0.06) both pass.

The other zeros that were looked at are faults of the runs: text out of a window, names squashed on the
phone, raw buttons.

**A tap on the drawing in `fishing` is the ticket's** (owner, 2026-12-17). `cli/fishing` scored 0 only for
a tap handler on the plain `div` around the water, which counted as a control made by hand, though the
ticket asks for "pressing Enter or tapping". Its rubric says `tapsArt` now: there a press on an element
with no words straight inside it is not a control. No other task has it. `cli` goes from 0 to 75 there;
`no-cli` stays 0, for a `validate` error and colours of its own. With both changes the pilot averages
65 (`no-cli`) and 81 (`cli`), one run each, so still no lead to read from it.

**Three runs per task decide the sweep** (owner, 2026-12-17). The pilot can't say whether two would do:
with one run per setup it doesn't show how much repeated runs differ. That comes from `eval-design-3`'s
five repetitions (standard deviation 27 points), the spread between tasks from the pilot, taken once as
measured (16) and once as wide as 30. Rough, from a normal approximation:

| true lead | win found, 30 × 2 | win found, 30 × 3 |
| --------- | ----------------: | ----------------: |
| +15 pp    |         52 to 73% |         59 to 84% |
| +20 pp    |         77 to 93% |         83 to 98% |

**Frozen (2026-12-17).** `SWEEP_RULE` in `evals/blip/lib/rule.mjs` names the thirty with a hash of their
rubrics and one of their tickets, and the bar: `full` against `no-cli`, three runs per task, at least
+10 pp with the interval above 0. A test fails when a rubric or a ticket changes. The reviewer isn't
started, so nothing here could be fitted to it. From here on a broken task is replaced, and the
replacement recorded, never tuned.

What scores a run is held too (owner, 2026-12-17): the code checks, the gates that set a run to 0, the
judge's prompt and `blip validate`. They may still change, since the pilot found two faults in them,
but each change needs an entry in `evals/blip/scoring-log.json` with the reason and the pilot's scores
before and after. Without it a test fails and the sweep is not read. Once the sweep's first run has
started nothing there changes any more: a fault found later is reported beside the result.
