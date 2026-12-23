# Review of the main play screen

**All eight findings are closed.** The user said yes to all of them on 2026-12-23, and they were built the same day. The findings below describe the game before that and are kept for their reasons, not as a to-do list.

| Finding                                  | What was built                                                                                                                          | Where      |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| 1. Statement cut off on a short phone    | One-line names there, and more room for the list. Whole for everyone at 375 x 553                                                       | #610       |
| 2. The "no" message covers the statement | It came out of the front wall on phones too. Since then most refusals are a label at the cell, only after a refused click, tap or Enter | #610, #620 |
| 3. Taken rows and columns are not heard  | "row taken" or "column taken" in the cell's name                                                                                        | #611       |
| 4. Undo says nothing                     | "Undone. Nadia is not placed.", the same for Redo and moves by hand                                                                     | #611       |
| 5. The next tap is about someone else    | "Nadia is next." for screen readers. The ghost says once: "To move Jo, pick Jo first."                                                  | #611       |
| 6. Wrong advice on a full, wrong board   | "Tap someone to move them"                                                                                                              | #611       |
| 7. The X has three names                 | "X" everywhere                                                                                                                          | #611       |
| 8. The diamond, and small room names     | "Target" in words. Room names 12 px on small phones, 11 px where that doesn't fit; "Reception" in INC-004 stays as it was               | #612       |

The table follows those pull requests; Track F has not checked the finished versions itself. Two things changed after this review and are not covered by it: the statements now keep their place whoever is picked (#617), and a bar with a More menu replaced Pause (#634). Still open is only what stands under [Not checked](#not-checked).

Checked on 2026-12-23 on the state of `postmortem` at 2bd85a39, with today's Notes. Measured in Chrome at eight sizes, from 360 x 740 to 2560 x 1440. INC-001 was played by touch and by mouse with a beginner's mistakes. INC-007 was looked at in every size and filled in by keyboard alone; I put the known answers in, so I did not test how hard it is to solve.

"Seen" is a fact. "I think" is an opinion. Track D is already changing the hint's buttons and bubble (#598), so those are left out. The Notes button, gone since #604, is covered in [notes-research.md](notes-research.md).

## Findings, the most important first

### 1. On a short phone, the statement you need is cut off

- **Seen:** at 375 x 553, picking each person in INC-001 to INC-005 cut off their first statement for 19 of 30 people. At 360 x 740 and 390 x 844: 0 of 30. It happens for everyone in INC-001, 003 and 004, and hardly at all in 002 and 005. In INC-001 the name "Nadia's yoghurt" takes two lines, which makes the row of faces higher.
- **Hits:** players on small phones, or in a browser with its bars showing.
- **Guideline:** Xbox 101 (readable text). The spec also says a statement of two lines fits on a short phone.
- **Smallest fix:** keep every name to one line on a short phone ("Yoghurt"). Check INC-003 and 004 for the same cause; I only confirmed it in INC-001.
- **Track:** D

### 2. On a short phone, the "no" message covers that same statement

- **Seen:** place Jo, then tap a cell in the same row. "Jo is already in this row." lies over the statement (message from y 464 to 501, statement from 455 to 502) and stays until the next tap. On the 390 phone it covers the line that says what a tap does. On a laptop it comes out of the board's front wall and covers no text you need, only room signs.
- **Hits:** everyone on a phone, most of all on a short one.
- **Guideline:** Xbox 101; WCAG 1.4.13 has the same idea for hover content, but does not strictly apply.
- **Smallest fix:** let it come out of the board's front wall on phones too.
- **Track:** D

### 3. A screen reader never hears which rows and columns are taken

- **Seen:** after Jo is placed, the floor of that row and column goes dark. The cell beside Jo still reads "the second row, in the third column, kitchen", with nothing about being taken. You learn it only by trying.
- **Hits:** blind players.
- **Guideline:** WCAG 1.3.1, Xbox 106. No decision speaks against it: the spec's "what a screen reader hears, stay the same" is only about furniture going dark in taken rows, so this is a plain gap.
- **Smallest fix:** add "row taken" or "column taken" to the cell's name.
- **Track:** A (`cellLabel` in `press.ts`), text by E

### 4. Undo says nothing, and what was said before is now wrong

- **Seen:** place Nadia, then Undo. The live region still says "…open space, Nadia", although the cell is empty. The same after an X and Undo. Tapping Jo's figure twice takes Jo off the board; the message is only the cell's name, not that Jo is gone.
- **Hits:** blind players. A sighted player who double-taps a figure also loses it, but sees it go.
- **Guideline:** WCAG 4.1.3 (status messages), Xbox 106.
- **Smallest fix:** say what changed: "Undone. Nadia is not placed."
- **Track:** D, text by E

### 5. The next tap is about someone else, and little says so

- **Seen:** place Jo, then tap another free cell to correct it: Nadia lands there. The game had already picked Nadia. Sighted players get the yellow frame and, on taller phones, the line "Tap to place Nadia". A short phone has no line, and a screen reader hears nothing about Nadia.
- **Hits:** beginners, blind players.
- **Guideline:** WCAG 3.2.2 has the idea (no surprise change), Game Accessibility Guidelines: help in context.
- **Smallest fix:** say "Nadia is next" to screen readers, and once, after the first Undo that follows such a tap: "Tap Jo first to move them."
- **I think** picking the next person is still right: the earlier measurement had it right in 40 of 93 cases, and it never costs a tap.
- **Track:** D, text by E

### 6. When everyone is placed and something is wrong, the line gives the wrong advice

- **Seen:** on a full, wrong board nobody is picked, and the line above the bar says only "Hold for an X". What you need now is to move someone. A tap on an empty cell answers "Pick someone from the cast first."
- **Hits:** beginners, at the most frustrating moment.
- **Guideline:** Xbox 109 (always clear what to do next).
- **Smallest fix:** "Tap someone to move them".
- **Track:** D, text by E

### 7. The X has three names

- **Seen:** the tile says "Empty", the line says "Tap for an X", the key line says "empty (X)", the ghost says "Pick the X", a screen reader hears "marked empty". The glossary allows only "X".
- **Hits:** beginners, people who read English as a second language.
- **Guideline:** WCAG 3.2.4 (same thing, same name).
- **I think** "Empty" also reads like a state ("this is empty") and not like something to put down.
- **Smallest fix:** one name everywhere. "Nobody" under the tile would say what the X means; "X" would match the glossary.
- **Track:** E decides the word, D builds

### 8. Two small things nobody explains or can easily read

- **Seen:** a small diamond marks the target in the row of faces. No text in the game explains it; only a screen reader hears "the target".
- **Seen:** room names on the board are 10 px on a 360 or 375 wide phone, 11 px at 390. Statements are 17 px. You need the room names for many statements.
- **Hits:** beginners; people with low vision.
- **Guideline:** Xbox 101. Its size for phones is larger than any text on this screen, so I use it as a direction, not as a pass mark.
- **Smallest fix:** write "target" where the diamond is; make the signs 12 px where they fit.
- **Track:** D

## Worth keeping in mind from game design

- **The Case of the Golden Idol** found that only "right" or "wrong" on a big puzzle frustrates players ([interview](https://www.gamedeveloper.com/design/case-of-the-golden-idol)). Our ghost does that on a full, wrong board, but "Show me" right beside it names the statement. I think that is enough, once finding 6 is fixed.
- **George Fan's rule** of giving a tip only to someone who does the wrong thing ([talk](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)) is what finding 5 uses.

## Not checked

- A real phone, a real screen reader (I read what the page hands to one), a switch or an eye tracker.
- Real players. Every "beginner" here was me, making mistakes on purpose.
- Text enlarged by the system, colour blindness simulated on the whole screen, playing with one hand.
- INC-003 to 006 and 008 to 011 beyond the statement count above.
