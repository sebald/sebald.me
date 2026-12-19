# Postmortem: handoff to Claude Code

Paste the prompt below into Claude Code, run from the root of the sebald.me repo.
First put this folder into the repo at `docs/postmortem/` (spec, mockups, this file).

## Setup, once

```bash
npx skills add backnotprop/pstack   # pick at least: no-comments, architect, tdd, interrogate,
                                    # arena, blast-radius, create-verification-skill, correct,
                                    # typescript-best-practices and the principle-* skills
```

## Prompt for Phase 0 (comment cleanup)

```text
Read docs/postmortem/postmortem-spec.md, section "Building", subsections
"Quality skills" and "Phase 0: comment cleanup". Do Phase 0 now, nothing else.

Use the no-comments skill, one area at a time, each on its own branch off main
with its own pull request against main, in this order:
1. src (the site)
2. packages/pushback
3. packages/blip-ui

Rules:
- In packages/blip-ui, keep the doc comments on exported component props:
  the docs build reads each prop's description and @default from them
  (cli/build/props.ts), and the props snapshot test guards them.
- Keep comments about things the code cannot change (browser quirks,
  outside limits such as Vercel's two properties per event).
- In the same pull requests, update AGENTS.md and
  packages/blip-ui/src/building-components.mdx with the new comment rule.
- No behaviour changes. Each pull request needs an empty changeset
  (pnpm changeset --empty) and must pass: pnpm lint, pnpm format:check,
  pnpm typecheck, pnpm test, pnpm test:game, pnpm changeset:check, and for
  Blip UI also pnpm blip:check with main as the base.
- Do not merge. Open the pull requests and report what was deleted, what was
  kept and why, and any constraint that was turned into a type, test or lint.
```

## After Phase 0

Continue with "Work packages" in the spec: Phase 1 (contracts) in one session
reviewed by a fresh subagent before they are fixed (spec, "Reviews"), then the five tracks (A to E) in parallel sessions, each in
its own git worktree, following "Rules for running tracks in parallel".
