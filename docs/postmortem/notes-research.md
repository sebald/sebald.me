# Notes: why they confuse, and what to do

**Decided and built. The user picked idea 3 on 2026-12-23: tap the face again for a maybe, only in SEV-2 and SEV-1.** The Notes button is gone (#604), and the ghost explains the maybe once (words in #600, shown since #605). [To build](#to-build) is what was asked for; where the game differs, the spec and those pull requests count. "Today" in this file means the game before that.

Still open: whether players find the second tap without being told, above all on a short phone.

Written on 2026-12-23. It builds on [placing-research.md](placing-research.md), which chose the X beside the faces.

## Why X and Notes get mixed up

What the screen does today (seen by playing INC-002 on a phone, 390 x 844, and a laptop, 1440 x 900):

1. **One frame means two things.** Lena has the same yellow frame and the same bold name when a tap places her and when it only marks her. The one difference is a filled button at the bottom of the screen, below the statements.
2. **The X and the small face are both "notes".** Both are bookkeeping, both sit in the middle of a cell, both toggle with a tap. The spec itself calls both "the player's note".
3. **The name says how, not what.** "Notes" could mean the X as well. The game also says "mark" (the line above the bar), "marks" (the ghost) and "marked empty" (the X, to a screen reader).
4. **It shows long before it is needed.** The button is there from INC-001. The ghost explains it only in the first SEV-2 or SEV-1.
5. **A small face does not say "maybe".** It looks like a name badge: "Lena is here".

Points 1 and 4 are facts about the screen. That they cause the confusion is my reading; only one player, the user, has told us about it.

## Who needs it

Counted with the solver on the shipped cases, on this branch's base (before #601):

| Case           | Steps that write a note about one person |
| -------------- | ---------------------------------------- |
| INC-000 to 006 | 0                                        |
| INC-007, 008   | 3 each                                   |
| INC-009        | 7                                        |
| INC-010, 011   | 5 each                                   |

So the brief is right for SEV-4 and SEV-3. For harder cases, #601 says its solver finishes them while keeping one or two facts in mind. I did not check that myself. A solver forgets nothing, so it does not show that people are fine without notes.

## What other games do

"Read" means I read the page. I played none of them.

| Game                         | Not here                                                | Maybe here                                                                                 | Source                                                                                                                |
| ---------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Murdoku (official)           | A cross                                                 | A tap leaves a note, a hold places                                                         | [review](https://lieofsight.com/friends/murdoku), read                                                                |
| murdoku-companion (fan tool) | Right click: "a global X", impossible for every suspect | Left click: a mark for the picked suspect                                                  | [readme](https://github.com/nkostas/murdoku-companion), read                                                          |
| A Murdoku-like phone game    | A tool of its own                                       | "Notes" shares one button with "Place"; a mark and an X never share a cell                 | [issue](https://github.com/izhekka/murdoku-mobile-game/issues/131), read                                              |
| NYT Sudoku                   | None                                                    | Normal and Candidate mode; Shift switches while held; candidates can fill in by themselves | [help](https://thenewyorktimeshelpcenter.helpjuice.com/360011158491-New-York-Times-Games/30467696592148-Sudoku), read |
| Good Sudoku                  | None                                                    | Notes fill in by themselves                                                                | [Vice](https://www.vice.com/en/article/good-sudoku-is-making-me-good-at-sudoku/), read                                |
| Star Battle app              | X, set by itself around a star                          | None mentioned                                                                             | [store page](https://apps.apple.com/us/app/star-battle-puzzle-game/id6770650723), read                                |
| Einstein's Riddle app        | A tap crosses out                                       | All options show from the start; a hold confirms                                           | [store page](https://play.google.com/store/apps/details?id=com.rottzgames.logic), read                                |
| Minesweeper                  | None                                                    | The question mark                                                                          | [Minesweeper Pro](https://minesweeper-pro.com/introduction/), read                                                    |
| Picma (Picross)              | -                                                       | Had a "guess" mark and removed it                                                          | [developer](https://steamcommunity.com/app/2134030/discussions/0/4406291673459654452), read                           |

What players and makers say:

- A Sudoku player: "we keep accidentally tapping the number instead of making a note" ([reviews](https://game-solver.com/sudoku-by-mobilityware/)).
- On Murdoku: "a quick click only leaves a note, and the tip that explains this shows up after your first try" ([review](https://lieofsight.com/friends/murdoku)).
- On Minesweeper's question mark: "for experienced players, it is totally useless" (Minesweeper Pro).
- Picma took its guess mark out once every puzzle could be solved without it. A player asked for it back.

What I take from it:

- The games that have both keep "not here" for everyone and "maybe here" for one person. Nobody merges them.
- Mixing up "sure" and "maybe" is the common complaint, more than missing the feature.
- Filling in candidates automatically removes the work, but in our game it would do the deducing. The spec rules that out.

Not found: a Cluedo app's own explanation of its marks (the page blocked me), Picross's own help, and any thread by Murdoku players about this. Search results mentioned dots for "maybe" in a Star Battle app, but I could not find that on the page, so it is not in the table.

## Game design rules we can use

| Rule                                                                                                                                   | Source                                                                                                                                                       | What it means here                                                          |
| -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| Teach a thing when it is needed, not at the start                                                                                      | George Fan, Plants vs. Zombies, tip 3 ([talk](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)) | No sign of notes before the first SEV-2 or SEV-1                            |
| Let the player do it once                                                                                                              | Tip 4                                                                                                                                                        | The ghost asks for one maybe, then is quiet                                 |
| At most eight words on screen                                                                                                          | Tip 5; he breaks it himself at times                                                                                                                         | "Not sure? Tap Lena again." is five. Today's line has 17, plus how to do it |
| Only tell those who need it                                                                                                            | Tip 7                                                                                                                                                        | Say nothing to a player who already made a maybe                            |
| Let the picture explain                                                                                                                | Tip 9                                                                                                                                                        | A "?" on the face and on the mark                                           |
| At most three things to keep in mind while learning                                                                                    | Celia Hodent ([GDC talk](https://celiahodent.com/gamers-brain-ux-onboarding/))                                                                               | Person, X, maybe. No fourth tool                                            |
| Recognising is easier than remembering                                                                                                 | [NN/g](https://www.nngroup.com/articles/recognition-and-recall/)                                                                                             | Show the state on the face, don't make the player remember a mode           |
| Show the mode where the player looks                                                                                                   | [NN/g](https://www.nngroup.com/articles/modes/), already in placing-research.md                                                                              | The frame changes, not a button far away                                    |
| Tutorials help complex games, not simple ones: up to 29% more play time in the most complex of three, no clear effect in the other two | [Andersen et al. 2012](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/), 45,000 players                                                     | Keep Day One, don't add lessons for small things                            |
| Only "right" or "wrong" for a big puzzle frustrates                                                                                    | The Case of the Golden Idol ([interview](https://www.gamedeveloper.com/design/case-of-the-golden-idol))                                                      | For Task 2: what the ghost says on a full, wrong board                      |

## Five ideas

Taps: a model player who makes no mistakes, average of INC-007 to INC-011. Today is 40.8. Real players will need more.

### 1. No notes (as little as possible)

- **Works:** the button, the N key and the small faces go. Same on phone, mouse and keyboard.
- **Taps:** 20.6. What was written down is now kept in the head.
- **X, hints, Undo, saves:** X unchanged. Fits #601. Old marks are dropped when a save loads.
- **Cost:** small, mostly removing code, plus a save migration.
- **Weak point:** in INC-009 the solver writes 39 marks. That is a lot to remember, and it takes away what the user now likes.

### 2. "Maybe" in the bar

- **Works:** today's button, renamed, and only in SEV-2 and SEV-1. While it is on, the picked face has a dashed frame and reads "Lena?", and marks carry a "?". Key N.
- **Taps:** 40.8, as today.
- **X, hints, Undo, saves:** nothing changes.
- **Cost:** small.
- **Weak point:** still a mode with its switch far from the faces, and it stays on for the next person.

### 3. Tap the face again (recommended)

- **Works:** pick Lena: a tap places her. Tap Lena again: dashed frame, "Lena?", and a tap means maybe. Tap once more, or pick anyone else, and it is certain again. On the keyboard press her number again, or N. The bar has one button less.
- **What suggests it:** a small "?" on the picked face, and the line "Tap to place Lena. Not sure? Tap the ?".
- **Taps:** 41.8, one more than today.
- **X, hints, Undo, saves:** nothing changes. Old marks show with a "?".
- **Teaching:** once, in the first SEV-2 or SEV-1: "Not sure? Tap Lena again."
- **Cost:** small to medium: the cast row, the "?" (drawn in code, like the X), texts, tests.
- **Weak point:** an accidental second tap switches to maybe. The next tap then leaves a small face instead of placing her; one Undo fixes it. Short phones have no room for the line, so there the "?" alone has to do it.

### 4. Two buttons above the faces

- **Works:** "Lena is here" and "Maybe Lena", always visible in SEV-2 and SEV-1. Key N.
- **Taps:** 40.8.
- **X, hints, Undo, saves:** nothing changes.
- **Cost:** medium, because of the layout.
- **Weak point:** the clearest wording but the most space. On a 375 x 553 phone it leaves no room for a statement (seen in the prototype).

### 5. "Not Lena"

- **Works:** no maybe at all. The X can be for everyone or, tapped again, for Lena only. Her X marks show only while she is picked.
- **Taps:** 61, half as many again as today.
- **X, hints, Undo, saves:** one idea instead of two, but old marks mean the opposite and would have to be dropped or turned round.
- **Cost:** large.
- **Weak point:** too many taps, and two kinds of X may confuse even more.

## Recommendation

**Idea 3, only in SEV-2 and SEV-1.** It removes the cause: the frame that says what a tap does now also says how sure it is. The X stays "nobody", and "maybe" becomes something about a person instead of a second kind of mark.

If that is too much, take idea 2, not today's version.

## To build

The user picked the idea. The details marked "detail" are Track F's, not the user's.

**Screen (Track D)**

- The Notes button goes, in every case. In SEV-2 and SEV-1, pressing the face of the picked, unplaced person switches between "place" and "maybe". Her number key and N do the same.
- Picking someone else, or the X, is certain again. Pressing a placed person's face never switches to maybe.
- Place: solid yellow frame, "Lena", a muted blue "?" in the tile's upper right corner. Maybe: dashed frame, "Lena?", the "?" in cream. The "?" stays inside the frame at full strength (detail). It shows only on the picked, unplaced face, never while the X is picked or during the question at the end.
- Every small face on the board carries the "?" too. It is drawn in code like the X, no new art: `MAYBE_ROWS` in the prototype.
- Line above the bar: "Tap to place Lena. Not sure? Tap the ?", then "Tap where Lena might be".
- Key line: "maybe (N)" comes in, and in these cases "names (L)" goes, because both don't fit. The key still works and Options has the switch (detail).
- SEV-3 and easier: no "?", no second press, N does nothing. Exception: a saved board that already holds small faces keeps the "?", so the player can still remove them (detail).
- A screen reader hears "Maybe Lena" and "Place Lena" on the switch, and the face's name has to say which one is on, for example "Lena, maybe". The prototype only announces the switch.

**Texts (Track E)**

- One ghost line, once, in the first SEV-2 or SEV-1: "Not sure? Tap Lena again.", with the picked person's name. Not for a player who has already made a maybe.
- #600 removes the ghost's lines about Notes because the feature was going to go. The old lines can still go, but the moment for the first SEV-2 or SEV-1 is needed for the new one.
- One word everywhere: "maybe". Not "note", "mark" or "Notes".

**Unchanged:** the X, Undo and Redo, how marks are saved, hints (#601 neither reads nor changes them), and that placing a person clears that person's maybes.

**Spec:** the Notes section, the controls table and the action bar's list of buttons.

**Try with a player:** whether anyone finds the second press without being told, above all on a short phone, which has no line.

## The prototype

All five ran in the real game in a prototype that is not in the repository. It showed them in every case, not only in SEV-2 and SEV-1, and had no ghost line.

Checked for idea 3, by touch and with mouse and number keys: a second press marks, picking someone else is certain again, an X leaves the maybes alone, placing Lena clears hers, one Undo brings them back.

Not checked: a real phone, a real screen reader, and whether anyone finds the second tap without being told.
