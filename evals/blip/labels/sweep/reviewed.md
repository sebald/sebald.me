# The six differences, looked at with the judge's answers shown

2026-12-17, before anyone had read the sweep's scores. The blind answers in `spot/` and `recheck/` are
unchanged: after the second look 24 of 30 match the judge (15 of 15 random, 9 of 15 split), so 6 go
against it and the rule's limit is 3.

The owner then saw the judge's answers and the code or picture behind each, and took the judge's side on
all six. This look was not blind, so it doesn't count towards the limit.

| Spot                              | Blind, second look | Judge | Reviewed |
| --------------------------------- | ------------------ | ----- | -------- |
| `camp-ways.key-named.a58da0`      | pass               | fail  | fail     |
| `camp-ways.key-named.e394f2`      | pass               | fail  | fail     |
| `campfire.still.9e5f21`           | fail               | pass  | pass     |
| `learn-skills.list.d02928`        | pass               | fail  | fail     |
| `marching-order.mark-part.72cad6` | fail               | pass  | pass     |
| `mill-lock.clue-in-window.034b2f` | pass               | fail  | fail     |

`camp-ways.key-named` is worded openly: a `Legend` names the keys, which meets its first half, and the
rows' names repeat them, which its second half rules out. Both runs have the same code there.
