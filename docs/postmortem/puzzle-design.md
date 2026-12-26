# How a good incident solves

Read this before generating, editing or reviewing an incident, and before changing the solver, the hints or the maybes. It says what the solve should feel like, what the research and our own measurements say, and the rules that follow. Where it disagrees with `postmortem-spec.md`, this file is newer.

## The experience

The player reads a statement and sees the few cells it leaves. They don't know which one it is yet, but they can already rule others out, and mark those with an **X**. The next statement rules out more. After a few of these, someone has exactly one cell left. That placement rules out a row and a column, and the next person falls.

> “Jo was by the window.” The only two windows are in the top row. We don't know which one, but Jo takes the top row either way, so every other cell in that row gets an X.

- Every X and every placement has a reason the player can say out loud.
- There is always a next step that can be found by looking, never by trying.
- The board remembers. What is learned is an X or a person on it. Only on SEV-2 and SEV-1 does the player need a fact about one person as well, and only until the next X or placement. They can keep it in mind, or put it on the board as a **maybe**.

Trial and error is a fault of the incident, not of the player.

## What was wrong with the first ten incidents

They had one solution and the solver of that time, the step solver (removed since), solved them “without guessing”, yet they played like guessing. Measured on 2026-12-22 with a simulated player who has only the statements, the X marks and the people already placed (techniques 1 to 6 below). The numbers are the ones the incidents had then; the redrafted ones that replaced them follow the rules below:

- That player finishes 1 of the 11 (INC-004). In 6 (INC-002, 003, 006, 008, 009, 010) nobody can ever be placed, in INC-000, 005 and 007 it ends after one person, in INC-001 after three. INC-006 to INC-010 are SEV-2 and SEV-1 and may ask for more than that, but they start with nothing to hold on to.
- The step solver kept a perfect list of open cells for every person at once. INC-009 took it 37 steps before the first placement, 26 of its 50 steps were a “what if”. No one does that in their head.
- Many statements leave 20 or more of the cells open (“not in the open space”, “exactly one column right of Ines” with Ines not placed). They give the player nothing to mark.
- The step solver had no technique for the example above. “Locked pair” needed two people sharing two lines; one person with all cells in one line was missing. So neither the rating nor the hints knew the move the game is about.

The lesson: **one solution and a solver that gets there are not enough.** The solver has to be limited to what a player can see and mark.

## The techniques

In order of difficulty. The first six use only the statements, the X marks and the people placed; we call them the **marking techniques**.

| #   | Technique                            | In the player's words                                                                                           | What it marks                                                                                         |
| --- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 1   | Read a statement                     | “Jo can only be on one of these cells”                                                                          | Nothing yet; it gives Jo's cells. Only “nobody was in the kitchen” is an X on the whole room at once  |
| 2   | One cell left                        | “This is the only cell left for Jo”                                                                             | Jo is placed; row and column go dark                                                                  |
| 3   | Line lock                            | “All of Jo's cells are in this row, so nobody else is in it”                                                    | X on the rest of the row or column                                                                    |
| 4   | Seen by all                          | “Wherever Jo is, this cell is in Jo's row or column”                                                            | X on that cell                                                                                        |
| 5   | Line's last cells                    | “Every row has someone. Only this cell is left in it, so its column is taken”                                   | X on the rest of that column                                                                          |
| 6   | Relation to someone placed           | “Ines is here, so Theo is one column to the right”; the culprit rule counts here too, once the target is placed | Narrows Theo as in 1                                                                                  |
| 7   | Only one fits with the target        | “The laptop is in the lounge, and of all of them only Jo still fits there, so Jo was there”                     | Places Jo, an X in line with every cell Jo has left, or from SEV-2 on a fact about Jo to keep in mind |
| 8   | Relation between two unplaced people | “Theo is right of Ines, so Ines can't be in the last column”                                                    | Nothing: a fact about Ines to keep in mind                                                            |
| 9   | Group lock                           | “These two share two rows, so nobody else is in them”                                                           | X on the rest of both rows, or a fact about someone else                                              |
| 10  | What if                              | “If Jo were here, nobody could be in that room”                                                                 | One look ahead, never a chain                                                                         |

An X means **nobody can be here**, and it counts for everyone. A maybe counts only for one person and rules nothing out, so the marking solver and the hints don't read it. Techniques 3 to 5 are always true for everyone, which is why the X alone is enough for them. 3 is a special case of 4, listed on its own because it is the first one to teach.

Other one-per-row-and-column games order them the same way. In the 1,800 Queens puzzles one site counted, forced cells and line locks alone solve 9%, group locks are needed in about 74%, testing one cell in 55%, and following a chain of tests in none: even their hardest dailies stay below it ([Queens techniques](https://www.playqueensgame.com/techniques), [solver heuristics](https://mspiegel.github.io/queens-without-backtracking/HEURISTICS.html)).

## Rules for every incident

Hard rules, to be checked by the validator:

1. Exactly one solution, exactly one culprit (as before).
2. The **marking solver** finishes it. It knows only the techniques allowed for the severity (below), and only what is on the board: X marks and people placed. From technique 8 on it can hold a fact about one person (“Theo is not in the last column”) until the next X or placement, then forgets it: one at a time on SEV-2, two on SEV-1. It keeps no hidden list of cells per person.
3. **No statement that can't be used:** at least one placement rests on it, traced back through the marks. Narrowing its own person's cells is not enough, and neither is a mark nothing later needs. The solve is the marking solver's, easiest technique first. A statement the solve could do without is reported as a note, not a fault.
4. **An opening:** at the start there are at least two places to begin, two people whose statements (or an empty room that) lead to an X or a placement, so the player isn't hunting for the one that does.
5. **No dead stretch:** after each step at least one next step exists. On SEV-4 and SEV-3 usually two or more do, and never more than two steps in a row have only one. The end, where only placements are left, doesn't count.
6. A chain, not a list: at most half the cast has one cell left by their own statements on the empty board. From SEV-3 on, the first placement rests on at least two marking steps; on a SEV-4, at least one placement does.
7. **A foothold:** in Day One and on SEV-4, at least one person can be placed on the empty board from a single statement. Opening with an X feels like guessing to someone who has just learned the game. A target object doesn't count: that it never stands on a chair is nothing the player is told.
8. **The culprit isn't shown at once:** the culprit's own statement and the target's don't put both in the same room. Not checked for Day One.
9. **“Alone” has one reading:** where the target is an object, the incident solves to the same board for a player who doesn't count it as company.
10. “What if” is not allowed up to SEV-2. On SEV-1 at most two per incident, each found wrong within two steps.
11. **Not too much like another one:** likeness, 0 to 1, is the average of the statements’ types, the order of the techniques and the walls, also with the plan turned over (`src/lib/alike.ts`, `pnpm postmortem:alike`). Above 0.6 the pair is worth a look, above 0.7 the new one needs another draft. Half of the first 21 incidents’ pairs are below 0.45; the three above 0.7 shipped before anyone compared them.

Wishes, to be used for choosing between drafts:

- One statement per person is enough for most; a second only where the solve needs it.
- At most one statement the solution doesn’t need (`spareClues`): without it the board is still certain. The easy severities can rarely do without any, because a solve with simple techniques takes more statements than the logic does.
- Statements that leave 2 to 5 cells, best in one row or column, are the best openers. Prefer places that exist once or twice: a window, the sofa, a small room.
- “Not” statements are weak openers. At most one per incident, and only where it finishes something.
- The culprit falls late, so the ending has something to say.
- One idea per incident. Murdoku's author starts from one key step (two people can only be together in the kitchen, so a third has to be in the bedroom) and adds steps before and after it ([interview](https://escapepuzzler.com/meet-your-maker-manuel-garand-murdoku-interview/)). Writers of pencil puzzles say the same about the opening ([essay](https://dennisc.net/writing/essays/puzzle-construction)). A key step used twice makes a solve feel designed, and easy steps between the hard ones give confidence ([Game Developer](https://gamedeveloper.com/design/the-care-and-feeding-of-interesting-logic-puzzles)).

## Severity

Rated by the hardest technique needed and by how many next steps are open, because both make Sudoku hard for people: the single steps, and how they depend on each other ([Pelánek](https://arxiv.org/abs/1403.7373)).

| Severity   | Techniques | Teaches                                                                |
| ---------- | ---------- | ---------------------------------------------------------------------- |
| Onboarding | 1 to 3     | Read, place, first X by a line lock                                    |
| SEV-4      | 1 to 4     | Chains of X marks                                                      |
| SEV-3      | 1 to 7     | A row's last cell, relations to people placed, who was with the target |
| SEV-2      | 1 to 9     | Relations between two people, group locks                              |
| SEV-1      | 1 to 10    | A single look ahead                                                    |

The threshold for open next steps (rule 5) comes from the first drafts; playtesting may change it.

## Statements without ambiguity

A statement has one reading, and what it names can be found on the board.

The exact words, and the ones to avoid, are in the [glossary](glossary.md).

- **Rooms:** every room shows its name on the board, always, not only on hover. A statement uses exactly that name. No two rooms in an incident share a kind or a name.
- **Doors are drawn closed**, the entrance too. An open gap looks like the rooms run into each other, or like a cell to stand in, and “beside” and “alone” depend on where a room ends. Doors stay decoration; no statement names one.
- **Beside** means directly left, right, above or below, in the same room, never diagonal and never through a wall or a door ([Murdoku](https://allthings.how/murdoku-explained-how-the-murder-mystery-sudoku-puzzle-works/) uses the same rule).
- **By the window** means on a cell that has a window. The window must be clearly on one cell, side windows too.
- **Row and column:** say it so it can be counted from the picture. “The top row”, “the second row”, … “the bottom row”; “the first column”, … “the last column”. Not “back row” or “by the left wall”: a front row can be the first one, and every room has a left wall.
- **In the column just left of Rosa’s** doesn't mean the same row, and never can. Day One or How to play says so once.
- **Alone** means nobody and nothing else from the cast in the room, the target included.
- **Furniture that exists more than once** is “a desk”; “the desk” only if there is one.
- **Tails are jokes, never facts.** “A mug in one hand” is fine; “where the coffee is” is not, since it reads like a clue.

## What the game has to offer for it

- The **X is a main tool**, not a hidden gesture: visible, explained in Day One, quick to use on many cells.
- Hints say what is missing and why, in the player's words. They rule cells out or find someone's only cell. Nothing goes on the board until the player presses for it.
- Day One teaches the line lock with the window example above.
- Placing someone keeps darkening the row and column, so only what the player worked out needs an X.

## Checking it is possible

A quick random search on six of our floor plans (INC-001, 003, 005, 006, 009, 010) found incidents for each that solve with techniques 1 to 6 alone. Of 206 layouts tried, 184 had a set of statements that does, and 102 of those had exactly one solution and at least two marking steps before the first placement. The best one on each floor plan needed one statement per person. So the floor plans can stay.

An example on the floor plan of The Last Coffee, not a shipped incident:

- Arne was beside the coffee machine.
- Leni was curled up on a sofa.
- Bo was in the fourth column.
- Ines was beside the meeting table.
- Theo was beside a desk.
- The coffee pot was in the second column.

Cells are row, column:

1. The Coach can be at 4,2 or 5,1. 5,2 is in the Coach's row or column either way: **X** (seen by all).
2. Leni's sofas are at 4,3 and 6,5. 4,5 and 6,3: **X** (seen by all).
3. Ines can be at 2,6 or 3,6, both in the last column. The rest of it: **X** (line lock).
4. The coffee pot can be at 2,2 or 4,2. The rest of the second column: **X** (line lock).
5. Every place Theo can be shares a line with 2,4: **X** (seen by all).
6. The top row has one free cell left, 1,4. Someone is there, so the rest of the fourth column: **X** (line's last cells).
7. Bo is in the fourth column, and 1,4 is its last cell: **Bo is placed.**
8. The top row and the fourth column are now taken. Theo has 2,1 and 2,3 left, both in the second row: **X** on the rest of it. Then Ines has one cell left, and the pot, the Coach, Leni and Theo follow, one after the other.

## Sources and gaps

Read on 2026-12-22, besides the links above: a [fan guide to solving Murdoku](https://murdokufans.pages.dev/en/strategy/) (start with the statements that leave the fewest cells), a [comparison with Murdle](https://culpable.cat/blog/en/murdoku-vs-murdle/) (hard cases are hard because several statements must be combined), and [how Griductive is made](https://dev.to/_a80b26c075279295b18e9/what-is-griductive-and-how-the-puzzles-are-made-24f5) (a second solver that works like a person rejects what it can't finish).

- None of them shows a cell by cell solve of a Murdoku scene, or says how it draws room names and doors. The marking techniques are carried over from Queens and checked on our own floor plans.
- The simulated player is a model. Whether the result is fun is only known after people played it.
- Grant Elyot's talk “Designing 10,000 Puzzles” (GDC 2025) and a Medium analysis of Murdoku's levels could not be loaded.
