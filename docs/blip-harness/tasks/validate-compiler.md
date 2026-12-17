---
status: done # todo | doing | done
step: H
depends: [validate]
pr:
---

# `validate-compiler`: Add a compiler pass that turns type errors on Blip into findings

**Problem.** The fast pass sees literal props only. A value built at run time, a wrong
callback, a child of the wrong type are `tsc` errors, long and unreadable for the purpose.

**Outcome.** `blip validate --compiler`: runs the project's own `tsc`, maps its diagnostics on
Blip imports and props to the X rules, and adds the allowed values from the manifest.

**Included.** Running `tsc --noEmit --pretty false` from the project, parsing its lines,
filtering to the files asked for. The mapping to X ids. Other errors passed through without
an id. A clear message when the project has no `typescript`.

**Not included.** TypeScript's API. A watch mode or cache.

**Acceptance criteria.**

- Fixtures: a wrong `variant` from a variable, a missing required `aria-label`, an unknown
  export; each yields its X finding with the allowed values or the closest name
- An error outside Blip is reported once, unchanged
- Without `typescript` installed the command exits 2 and says what is missing
- The time of the pass on the template is in the pull request

**Depends on.** [`validate`](validate.md).

**Changes in the eval.** `collect.mjs` uses `--compiler`. Used by the reviewer.

## Notes

- **Two new rules**, `X-REQUIRED-1` (a required prop is missing) and `X-TYPE-1` (a prop or a child
  of the wrong type), both `check: compiler`: only `tsc` finds them. The three old X rules cover
  the rest. Other errors keep `tsc`'s code in `rule` and have no fix or reference
- **Never clean without checking.** `tsc` prints nothing when no config includes a file (Vite's
  `tsconfig.json` has `files: []` and references) and skips every type when any file has a syntax
  error. The first follows the references and names the files left over; both, and a project
  without `typescript` or with a config error, exit 2 with what to do. Errors in files not asked
  for, or on unchanged lines with `--changed-since`, are counted (`typeErrorsElsewhere`)
- **An error inside a handler isn't the prop's**: what stands in a function, a call or JSX given
  to a prop passes through as it is
- **The same fault is said once.** Where the fast pass found it too, its finding stays, with the
  same fingerprint, and takes `tsc`'s closest name
- **Time** on the template with Blip installed: about 0.4 s for 10 files, `tsc` nearly all of it
- **The flag is hidden** from `blip --help` and only in `blip validate --help`: it is for the
  reviewer, and the `cli` configurations should see the CLI they saw before
- **`collect.mjs` doesn't use it**, unlike planned: a run with a type error already fails the
  build gate (`tree.tsc`), so it would count the same error twice and make `validate`'s errors
  incomparable with the rounds so far
- Known limit: with `--changed-since`, a type error on an unchanged line that the change caused is
  counted, not listed
