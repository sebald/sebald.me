---
status: done # todo | doing | done
step: H
depends: [validate, eval-audit]
pr: 309
---

# `validate-own-lines`: `--changed-since` reports what the edit wrote, not what sat beside it

**Problem.** `blip validate --changed-since` keeps a finding when a changed line lies inside
its anchor element (Q8). That is right for a fault in the element as a whole (a `Dialog`
without a `Title`: adding to the dialog is where to say so), and wrong for a fault in what is
written on one line: an agent that adds a `Meter` inside a template `div` is told about the
div's colour classes. In the eval's `plan-skill` runs nearly every finding was such a
template fault (`eval-audit`), and `cli` and `plan` runs spent turns fixing them. The eval
now filters them out of its score, but agents and real users still get them.

**Outcome.** A fault pointed at an attribute, a class string or a style (`Fault.at` other
than the opening tag) is reported only when one of its own lines changed. A fault pointed at
the element (the `at()` helper) or only anchored keeps the element rule. The split follows
where a check points; a check pointed at a class whose fault depends on more than it (the
element's children, ancestors or other class strings: `cursor-roles`, `motion-reduce-guard`,
`stage-no-fixed`, `text-own-colour`, the transition checks) says `scope: 'element'` on its
fault (found by the review).

**Included.**

- `cli/validate/findings.ts`: each finding's `scope`, `own` or `element`, in `--json` too.
- `cli/validate/changed.ts`: `touches` reads a finding's own lines or its element's by its
  `scope`.
- `spec.md` step 6 and Q8: the rule as it now stands.
- A test: an edit inside a `div` with a colour class reports nothing; a colour written on a
  changed line is reported. The existing tests (a `Dialog` without a `Title` reported for an
  edit inside it, not for one in its sibling) still hold.

**Not included.** Showing the element's other faults as "nearby, not yours": nothing asks
for them yet. Dropping the eval's `ownFindings`: once this and `eval-audit` are both on
`blip-harness`, the eval should read the CLI's own filter (it now keeps faults in the element
as a whole, which `ownFindings` drops); done in this branch after `eval-audit` merges.

**Acceptance criteria.**

- `node --test 'cli/**/*.test.ts'` in `packages/blip-ui` passes
- `pnpm blip:check` passes

**Depends on.** [`validate`](validate.md), [`eval-audit`](eval-audit.md) (found it).

**Changes in the eval.** The `cli` and `plan` configurations see fewer findings while they
work: not comparable with earlier labels on what `validate` told the agent.
