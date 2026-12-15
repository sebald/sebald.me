---
status: todo # todo | doing | done
step: H # for the article (2026-12-15)
depends: [rule-format]
pr:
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

Filled in while the task is worked on: what changed, decisions, numbers.
