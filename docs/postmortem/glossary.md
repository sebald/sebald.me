# Words for places on the board

One word per thing, the same in statements, Day One, hints, How to play and new boards. Two words for one rule look like two rules to the player.

Statements get these words from `src/lib/phrases.ts`, and a test there checks them. Everything else is written by hand: look here first. A new word goes into this list before it goes into the game.

## Where someone was

| Say                                                                              | It means                                                                                                  | Don't say                                            |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| in the top row, in the second row, … in the bottom row                           | the row, counted from the top of the picture                                                              | back row, front row, window row, first row, last row |
| in the first column, in the second column, … in the last column                  | the column, counted from the left                                                                         | by the left wall, on the right, left column          |
| in the row just above Rosa’s, in the row just below Rosa’s                       | anywhere in the row next to Rosa’s, not only over or under Rosa                                           | one row above Rosa, right above Rosa                 |
| in the column just left of Rosa’s, in the column just right of Rosa’s            | anywhere in the column next to Rosa’s                                                                     | one column left of Rosa, to the left of Rosa         |
| in the kitchen                                                                   | on any cell of that room, with the name its sign belongs to                                               | at the kitchen, near the kitchen                     |
| in the same room as Jo, not in the same room as Jo                               | the same room, or a different one; nothing about how close                                                | with Jo, near Jo                                     |
| by the window, by a window                                                       | on a cell that has a window. “The” when the board has one window cell, “a” when it has more               | at the window, near a window                         |
| beside the printer, beside a plant, beside Rosa                                  | directly left, right, above or below it, in the same room. Never diagonal, never through a wall or a door | next to, right next to, near, at, by                 |
| not beside the printer, not beside any plant                                     | beside none of them                                                                                       | not beside a plant                                   |
| sitting on the sofa, sitting on an office chair                                  | on the cell with that seat. Leni is “curled up on” it                                                     | in the chair, at the desk                            |
| alone in a room, had the kitchen to themselves                                   | nobody and nothing else from the cast in that room, the target included                                   | on their own, by themselves                          |
| alone with Walter                                                                | the two of them in one room, and nobody and nothing else from the cast                                    | with Walter                                          |
| Exactly two of the cast were in the kitchen, None of the cast was in the kitchen | things count too, a coffee pot as much as a person                                                        | people, somebody, nobody                             |

- **“The” or “a” for furniture:** “the” when the board has one of it, “a” when it has more.
- **“Beside” is the one word for people, furniture and things.** On today’s boards a statement can only use it for furniture: two of the cast directly beside each other would share a row or a column, and each holds only one.
- **“Beside” is about the place, not about standing or sitting.** Someone on a seat directly next to the fridge was beside the fridge. Beside an office chair means beside that chair, not on it. Someone sitting on one office chair is beside an office chair only if another one is directly next to them.
- **No plain “chair”** in a statement on a board that has office chairs too, since an office chair is also a chair.
- **“By” is only for windows,** “beside” for everything else. Mixing them makes two rules look like one.

## The board and what is on it

| Say         | It means                                                                                                                                                                                      | Don't say                   |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| cell        | one square of the floor plan                                                                                                                                                                  | square, tile, field, spot   |
| room        | an area with walls round it. The open space and the hallway are rooms too                                                                                                                     | area, zone                  |
| the cast    | everyone and everything to place, the target included                                                                                                                                         | players, suspects, people   |
| the target  | who or what the case is about, a person or a thing                                                                                                                                            | victim                      |
| a thing     | one of the cast that is no person, such as the coffee pot. It goes only on a cell without furniture. To players we say “Things are always on the floor, never on a chair or other furniture.” | object, item, missing thing |
| the culprit | the one alone in a room with the target                                                                                                                                                       | murderer, thief             |
| statement   | one true sentence about where someone was                                                                                                                                                     | clue, hint                  |
| hint        | help from the ghost                                                                                                                                                                           | tip, clue                   |
| X           | on a cell where nobody can be. It counts for everyone                                                                                                                                         | cross, block, empty         |
| maybe       | on a cell where one of the cast could be: their small face with a “?”. It counts only for them. Only in SEV-2 and SEV-1. Tapping the picked face again switches to it                         | note, mark, pencil          |

## A new board

- Rows and columns get the names above, in the board file too. A test checks every template.
- Two rooms never share a name or the first word of it, because the sign shows only that word (“Boss’s” and “IT corner” are written out as they are here).
- Jokes at the end of a statement use none of the words for places. The rules for them are in [the spec](postmortem-spec.md), under Running gags.
