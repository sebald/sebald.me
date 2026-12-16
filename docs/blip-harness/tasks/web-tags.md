---
status: done # todo | doing | done
step: H # for the article (2026-12-15)
depends: [rule-format]
pr: https://github.com/sebald/sebald.me/pull/359
---

# `web-tags`: Tag every rule by whether it contradicts web defaults, and read the runs by it

**Problem.** Many of Blip's rules contradict what an agent trained on the web builds by default
(focus as a cursor, not an outline; yellow only for "look here"; a window is one of four shapes;
list navigation never moves). If that pull is why agents miss the rules, the gap between no
harness and the harness should be widest on those rules and near zero on the ones that match
web practice. Nothing measures that yet.

**Outcome.** Every rule in the `*.blip-rules.yaml` sidecars carries
`web: contradicts | aligns | neutral`; a committed prediction; the pass rates per group and
configuration, read on the existing runs and later on the sweep.

**Included.**

- The field in the rule format (the schema, `rules.json`, the docs build), and a value on all 313
  rules. An agent proposes; the owner decides the borderline cases.
  - `contradicts`: a web default would break it (outline focus, a yellow button face).
  - `aligns`: web practice already meets it (a button has an accessible name).
  - `neutral`: Blip-only, no web default either way (spacing role names).
- The tags are frozen (a commit) before any analysis reads them.
- The prediction, committed in the same commit, before looking: without the harness the pass
  rate is lower on `contradicts` than on `aligns`, and the harness's gain is larger on
  `contradicts`.
- A script that reads a label's runs per group: pass rate of each rule's checks and statements
  per configuration, with the same bootstrap as `lib/compare.mjs`. First on `eval-power`,
  `eval-design` and `eval-design-2`, then on the sweep.

**Not included.** Changing any rule's wording or severity. A claim per rule (counts are too
small; groups only).

**Acceptance criteria.**

- Every rule has a `web` value; the docs build fails on a rule without one
- The tags and the prediction are committed before the script's first output
- The script's result is in `evals/blip/results/<label>/web-tags.md` for each label read
- Rules with no check and no statement are counted and named, not silently left out

**Depends on.** [`rule-format`](rule-format.md).

**Changes in the eval.** A secondary measure for the sweep ([`../article.md`](../article.md),
"Web tags"); figure 5 of the post.

## Notes

### How a rule is tagged

"Web practice" means what a competent web developer does by habit when building an app's interface in React: HTML and CSS/Tailwind habits, ARIA and WCAG, common component libraries (Radix, MUI, shadcn and the like), and the usual conventions of web apps and their copy. It does not include game UI conventions.

- `contradicts`: there is a common web habit that, followed here, breaks the rule. You must be able to name the habit. Examples: focus is shown by a cursor and never an outline (web: a focus ring); the accent colour is never a button's face (web: a filled primary button).
- `aligns`: there is a common web habit that, followed here, meets the rule. You must be able to name it. Example: an icon button has an accessible name (web: `aria-label`).
- `neutral`: web practice has no habit either way. The rule is about something only Blip or a game has, or about which of Blip's own parts, props or names to use where a web developer would have no expectation. Example: spacing is named by role.

How to decide:

1. Judge what the rule asks for, not how Blip's API happens to spell it. A rule that names Blip's part for something every web kit has too (a dialog needs a title) is judged by the habit (aligns). A rule that only says which Blip prop or part is the right one, with no habit for or against, is neutral.
2. "Use Blip's part, don't build your own" is `contradicts` only where the web has an everyday way of doing it by hand or with plain CSS/HTML that a web developer would reach for without a second thought even with a component kit at hand (a flex/grid of their own, a Tailwind size or colour on text, a `keydown` listener). Otherwise `neutral`.
3. If a rule asks for two things with different tags, tag by its main demand, the first or the one the rest explains.
4. Don't guess how often agents break the rule. The question is only whether a web habit exists and which way it points.
5. When torn, choose the better one and set confidence to `low`.

### Who tagged

Two fresh agents tagged all 313 rules separately, from the definitions above and each rule's id and
text only: no docs, no rubrics, no results. They agree on 286 (91%, Cohen's kappa 0.85); those tags
stand as they are, though both were unsure of some. The owner decided the other 27
(2026-12-16), accepting every suggestion of the session that built this, which had read why
eval-design-3's runs failed. Both
readings, with the habit each named: [`../evidence/web-tags.tsv`](../evidence/web-tags.tsv).

### What is read, fixed before the first reading

- **Kit statements, the main reading.** A statement's rules are the ones its note and text name, in
  the rubrics the label ran on. Where their tags differ it takes the weakest rule's: contradicts,
  then neutral, then aligns, because it fails with any of them. Read a second time on only the
  statements whose rules have one tag. Per run, the share of a group's statements passed.
- **`validate`'s checks, beside it.** Per run, the share of a group's checked rules with no finding.
  Near 100% for most, so only the gain within a group says something.
- **The test.** Contradicts less aligns, per run, on the tasks that have both; 95% bootstrap over
  tasks, then runs (`lib/compare.mjs`). Each label alone, never pooled.

**The prediction.** Without the CLI the pass rate is lower on `contradicts` than on `aligns`
(the interval below 0), and the CLI's gain is larger on `contradicts` (the interval above 0).

Known before reading, from the dry run (`--dry`, which reads no pass rate) and earlier work:

- eval-design-3 groups as 37 contradicts, 40 neutral, 11 aligns; 5 statements name no rule. Aligns
  sits in 6 of the 10 tasks, so both tests rest on those six and a wide interval is likely.
- The first version took only statements whose rules share a tag. That left 32 out, and 10 of the
  15 contradicts were one statement (`no-own-text`), so the weakest rule decides instead. Changed
  after the dry run, before any pass rate.
- It was known that six statements failed in every eval-design-3 run. By group: two contradicts
  (`one-accent`, `escape-back`), one aligns (`brief`), three neutral. They stay in.
- eval-power's statements name no rules, so only its checks are read.
- 181 rules have neither a check nor a statement: 29 contradicts, 44 aligns, 108 neutral. Each
  label's `web-tags.md` names them.

### Result on the four past labels (2026-12-16): the prediction is not supported

The tags, prediction and script were committed first (`8337b3e6`). Kit statements, contradicts less
aligns, 95% intervals; the tables are in each label's `web-tags.md`:

| Label           | `no-cli`: contradicts, aligns | Passes fewer without the CLI?         | The CLI gains more?         |
| --------------- | ----------------------------- | ------------------------------------- | --------------------------- |
| `eval-power`    | not read (no rules named)     | not read                              | not read                    |
| `eval-design`   | 73%, 61%                      | not shown, +20 pp (−25 to +70)        | not shown, −13 (−37 to +5)  |
| `eval-design-2` | 73%, 38%                      | no, the other way, +44 pp (+3 to +83) | not shown, −22 (−67 to +14) |
| `eval-design-3` | 73%, 65%                      | not shown, +11 pp (−16 to +43)        | not shown, +3 (−18 to +24)  |

On only the statements whose rules share a tag, `eval-design-3` also goes the other way (+26 pp, +3
to +58). `validate`'s checks gain 1 to 3 pp on contradicts and 0 to 1 on aligns; the shares sit
at 97% and up in every group, and a `cli` agent can run `validate` itself, so that says little.

Looked at afterwards, so no test:

- **The low aligns share leans on two statements.** `quest-notice/brief` (0 of 12 without the CLI)
  was already removed because the judge couldn't see the text. `mute/named` (3 of 12) asks for the
  key in the name, which is more than the web habit. Without the two removed statements
  (`brief`, `travel/escape-back`) `eval-design-3` reads 74% against 78%, −3 pp (−23 to +16): no
  gap either way.
- **Several contradicting rules hold without the CLI.** In `eval-design-3`, `no-cli` passed
  `bestiary/search-window` 5 of 5, and `no-own-text` in 46 of 50. The kit's props and the
  template's code may carry the rule there; nothing here tests that.

**What it means for the plan.** "Agents miss the rules because the web pulls the other way" is not
backed by these runs; they can't rule it out either, with 11 aligns statements in 6 tasks.
[`sweep-tasks`](sweep-tasks.md) leans its 30 tasks towards contradicts, which fits the post's angle
but is no longer a reason to expect a larger gain. For the sweep to answer this, those tasks need
more aligns statements, so at least 20 of the 30 get one (owner, 2026-12-16).
