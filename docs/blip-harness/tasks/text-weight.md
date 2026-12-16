---
status: done # todo | doing | done
step: J
depends: [validate]
pr: 366
---

# `text-weight`: A rule against bold and italic of one's own

**Problem.** The statement `no-own-text`, in 12 of the sweep's tasks, fails bold and italic. Blip had
rules for the size and the font of text, none for its weight. The owner kept the statement in the
rubric review and asked for the rule.

**Outcome.** `F-TEXT-3`, with the check `text-own-weight`: a weight or `italic` class, `fontWeight`,
`fontStyle`, and a `<b>`, `<strong>`, `<i>` or `<em>` with words in it.

**Not included.** Upper case, letter spacing and underlines. CSS files, which `validate` doesn't
read. Pushback's own six places.

## Notes

- `font-[600]` was reported as a font of its own (F-TEXT-2). It is a weight, so it is F-TEXT-3 now
- `font-normal` and `font-thin` count too: they are a weight of one's own as much as bold is. Emphasis
  inside a sentence has no part in the kit, so the rule says such a word stays plain
- Known gap, shared with the other class checks: Tailwind's important mark (`font-bold!`) hides a
  class from them, because `utilityOf` leaves the `!` on
- A warning, not an error, for the reason in [`own-controls`](own-controls.md)
- **Checked on the code of past runs** (`~/.cache/blip-eval`, no new runs): 50 of 382 `no-cli` runs
  have one, 13 of 364 `cli` runs. The template's own lines are bold, so many copy what they see.
  From now on the CLI tells an agent about it, and `no-own-text` scores it, so it may widen the CLI's
  lead in the sweep. That is what a rule with a check is for, but it was written after these runs
- [`sweep-tasks`](sweep-tasks.md) cites it in `no-own-text` once this is merged
- **Wording, in the same PR.** Blip is meant for games of any setting, an office too. The seven rules
  about gold say "currency", the HUD's rules say what holds outside a fight ("a member's main
  pool"), each still with hit points as an example, and a few examples are an
  office's (`Not enough budget: 15 short.`). No rule asks for anything else than before. The
  tasks and rubrics keep "gold": the test game has it
