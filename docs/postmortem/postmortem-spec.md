# Postmortem: game specification

Dec 19, 2026 · @Sebastian

## Purpose and constraints

Postmortem is a browser logic puzzle: the player places a cast of office characters on a floor plan, using Sudoku placement rules and written clues, to find out who committed a small office crime. This document collects everything needed to build it; it is complete, and building can start from it.

**Fixed constraints**

- Runs in the browser (desktop and mobile).
- Mobile optimized: on small screens the game fills the whole viewport and feels fullscreen (no page scrolling, board and controls scale to fit, safe areas respected); larger screens get the same layout adapted, not a separate one.
- Tone: the game is funny. Incidents mock office life and the habits of software and product development, laughing at patterns rather than at people.
- Set in an office: rooms, furniture and cast come from office life.
- Name, look and wording are our own. The placement mechanic is shared with Murdoku (one person per row and column), but nothing else is borrowed.

**Technology**

- Lives in the [sebald.me repo](https://github.com/sebald/sebald.me) as its own package under `packages/`, the same way as Pushback, and ships under sebald.me/lab.
- UI is built with [Blip UI](https://github.com/sebald/sebald.me/tree/main/packages/blip-ui) (`@sebald/blip-ui`), the pixel-art game design system in the same repo (React 19, Tailwind CSS v4). Its `Stage` already scales the game in whole pixels to fill the viewport, switches to a tall layout on an upright phone and has a fullscreen mode, which covers most of the mobile constraint.
- The board is flat 2D (no three.js), see Board rendering below.

## Parts inventory

The game needs 33 parts in five areas; 32 are in the first playable version (MVP). Only the incident editor waits, since the generator plus hand edits cover authoring.

| Area              | Part                          | What it covers                                                                                                                 | Priority |
| ----------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------- |
| Puzzle logic      | Board model                   | Grid size, rooms, objects, and which cells can hold a person                                                                   | MVP      |
| Puzzle logic      | Cast model                    | Suspects plus the target (a colleague something happened to, or an object like the yoghurt)                                    | MVP      |
| Puzzle logic      | Clue vocabulary               | The clue types the game supports (room, object, neighbour, row or column, negation, relative position) and how each is phrased | MVP      |
| Puzzle logic      | Rules checker                 | Tests a placement against the row and column rule, blocked cells and every clue                                                | MVP      |
| Puzzle logic      | Solver                        | Proves each incident has exactly one solution and exactly one culprit                                                          | MVP      |
| Puzzle logic      | Difficulty rating             | Ties an incident’s severity to the techniques needed to solve it                                                               | MVP      |
| Puzzle logic      | Incident file format          | One JSON file per incident: board, cast, clues, story text, solution                                                           | MVP      |
| Content           | Incident authoring            | How incidents are made: by hand, generated, or generated and then edited                                                       | MVP      |
| Content           | Incident editor               | Internal tool to build an incident and run the solver on it                                                                    | Later    |
| Content           | Story and tone guide          | Voice for clues, incident intros and reveals; rules for office humour                                                          | MVP      |
| Content           | Incident set                  | Number of incidents, order, severity curve, onboarding incident                                                                | MVP      |
| Gameplay          | Placing                       | Put a character on a cell, move or remove them                                                                                 | MVP      |
| Gameplay          | X and maybe                   | Mark cells as ruled out, and cells where one person might be                                                                   | MVP      |
| Gameplay          | Clue tracking                 | Tick off clues, highlight the cells a clue refers to                                                                           | MVP      |
| Gameplay          | Undo, redo, reset             | Step back, step forward, start the incident over                                                                               | MVP      |
| Gameplay          | Mistake feedback              | Rule conflicts refused at once; wrong deductions found on the full board or by a hint                                          | MVP      |
| Gameplay          | Hints                         | The ghost shows the next step on the board and can do it                                                                       | MVP      |
| Gameplay          | Accusation and reveal         | The player names the culprit; a short scene confirms it                                                                        | MVP      |
| Presentation      | Visual style                  | Art direction, palette, pixel scale, fit with sebald.me                                                                        | MVP      |
| Presentation      | Board rendering               | Flat 2D floor plan in a high three-quarter view (DOM, SVG or canvas to be decided)                                             | MVP      |
| Presentation      | Tile and furniture set        | Floors, walls, desks, chairs, plants, printer, fridge                                                                          | MVP      |
| Presentation      | Character art                 | Portrait and board sprite per character, with poses                                                                            | MVP      |
| Presentation      | UI layer                      | Clue list, cast panel, menus, dialogs                                                                                          | MVP      |
| Presentation      | Animation                     | Placing feedback, solved state, reveal scene                                                                                   | MVP      |
| Presentation      | Sound                         | Effects and music, with mute                                                                                                   | MVP      |
| Platform and meta | Input                         | Mouse, touch and keyboard                                                                                                      | MVP      |
| Platform and meta | Responsive layout             | Fills the screen on every device: board and clues stacked on a phone, side by side on desktop; no page scrolling               | MVP      |
| Platform and meta | Accessibility                 | Keyboard play, readable cell names for screen readers, marks that do not rely on colour                                        | MVP      |
| Platform and meta | Save progress                 | Local save per incident, no account                                                                                            | MVP      |
| Platform and meta | Incident list and progression | Incident list, open and resolved states                                                                                        | MVP      |
| Platform and meta | Stats and sharing             | Solve time, hints used, a shareable result                                                                                     | MVP      |
| Platform and meta | Hosting and integration       | Where the game lives and how it is deployed                                                                                    | MVP      |
| Platform and meta | Language                      | English, German, or both                                                                                                       | MVP      |

The puzzle logic parts carry the most risk: an incident without a unique solution breaks the game, so the solver comes before any art.

## Decisions

| Topic              | Decision                                                                                                                                                                                                                          |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UI library         | Blip UI from the sebald.me repo                                                                                                                                                                                                   |
| Hosting            | sebald.me repo and sebald.me/lab, like Pushback                                                                                                                                                                                   |
| Crime and target   | Both: some incidents happen (harmlessly) to a person, others to a stolen or sabotaged object. Settings are stereotypical office and product development situations, played for laughs                                             |
| Cast               | Nine of Pushback’s ten characters plus Rosa (a designer), Finn (the intern), Uwe (IT), Arne (the agile coach) and Leni the office dog; Pushback’s ghost is the onboarding buddy and gives the hints. All of them are drawn new    |
| Art style          | Pixel art at two art pixels per stage pixel, like a polished 16-bit game: shaded sprites, soft coloured outlines, one main colour and one silhouette per character (see Look). The UI is Blip UI’s. No art is taken from Pushback |
| Grid size          | 4×4 for onboarding, 6×6 for the MVP incidents, 9×9 after the MVP                                                                                                                                                                  |
| Incident authoring | The author briefs each incident (target, culprit, reveal line); a generator builds the puzzle; drafts are edited by hand where needed                                                                                             |
| Language           | English for now                                                                                                                                                                                                                   |

## Board rendering

The board is a flat 2D floor plan, drawn in a high three-quarter view (from above and slightly from the front, as in the chosen mockup). The puzzle is about rows and columns, and a flat board shows them as they are. An isometric 3D board makes the player translate the diagonal view back into straight lines first, which adds work that is not part of the puzzle.

What the comparison showed:

- In 3D, walls hide cells and the row and column labels no longer line up with the cells.
- In 2D, every cell stays readable and easy to tap at phone size, and the art is sprites only, with no 3D models.
- The reveal at the end of an incident plays in its own flat room scenes, so no 3D view is needed anywhere.

**Chosen: flat 2D board**

![Mockup of the flat 2D board](mockups/mockup-2d-topdown.png)

**Rejected: isometric 3D board**

![Mockup of the isometric 3D board](mockups/mockup-3d-isometric.png)

Both mockups were made with Gemini from Pushback art as style reference; they show direction, not final layout.

## Incidents

The game has 51 puzzles so far (an onboarding incident plus 50 regular ones, on the way to 50), called **incidents**. Each one is filed like a ticket with an ID and a severity: SEV-4 is the easiest, SEV-1 the hardest. With the title Postmortem, the pair explains itself: you solve the incident, then write the postmortem.

| Word       | Difficulty scale          | Fit                                               |
| ---------- | ------------------------- | ------------------------------------------------- |
| Incident   | Severity (SEV-4 to SEV-1) | Software and crime at once; pairs with Postmortem |
| Ticket     | Priority (P4 to P1)       | Everyone in an office knows tickets; less crime   |
| Escalation | Level 1 to 4              | Funny, but awkward in a list (“Escalation 7”)     |
| Bug report | Severity                  | Narrow to software; a crime is not a bug          |

All incidents after Day One use the 6×6 board. About two targets in three are objects, the others people; when a person is the target, something harmless happened to them (they fell asleep, got snowed under, had their holiday cancelled). The incident list runs by severity, easiest first, and within one by number, with INC-000 as the tutorial and INC-001 as the first real incident. A new case takes the next free number and keeps it, so the numbers don't follow the severity: progress is kept by number, and nobody loses theirs when cases are added. `pnpm postmortem:renumber` would give all of them new numbers and every mention of one would follow; the save then needs a new version.

| ID      | Incident                 | What happened                                                                                                      | Target | Severity |
| ------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------ | ------ | -------- |
| INC-001 | The Missing Yoghurt      | A yoghurt with a name on it vanished from the office fridge.                                                       | Object | SEV-4    |
| INC-002 | Who Broke Prod?          | Someone deployed at 16:55 on a Friday, and production went down.                                                   | Object | SEV-4    |
| INC-003 | Duck Typing              | The rubber duck vanished from the dev desks, halfway through a bug.                                                | Object | SEV-4    |
| INC-004 | Reply All                | Someone answered the 2,000-person welcome mail with “Thanks!” to everyone.                                         | Object | SEV-3    |
| INC-005 | Slide 97                 | Walter dozed off in the meeting room on slide 97 of the quarterly review.                                          | Person | SEV-3    |
| INC-006 | The Last Coffee          | The coffee machine is empty, nobody refilled it, and someone descaled it with oat milk.                            | Object | SEV-3    |
| INC-007 | Scope Creep              | A Designer got snowed under with change requests on launch day.                                                    | Person | SEV-2    |
| INC-008 | Force Push               | Two weeks of work disappeared from the main branch.                                                                | Object | SEV-2    |
| INC-009 | Could Have Been an Email | Arne is still stuck in hour four of a meeting about meetings.                                                      | Person | SEV-2    |
| INC-010 | The Roadmap Heist        | The Q3 roadmap vanished from the whiteboard the night before the board meeting.                                    | Object | SEV-1    |
| INC-011 | Out of Office            | A PM’s holiday got cancelled on their last day before it, auto-reply already on.                                   | Person | SEV-1    |
| INC-012 | Piece of Cake            | The birthday cake is gone, an hour before the birthday. Only the candles are left.                                 | Object | SEV-4    |
| INC-013 | Nothing Else On          | The remote for the big screen is gone. The office has been watching a cooking show since Monday.                   | Object | SEV-4    |
| INC-014 | Signed For               | A parcel was delivered at nine and gone by ten. Nobody can read the signature.                                     | Object | SEV-4    |
| INC-015 | Mislabelled              | The label maker is gone. The last thing it printed was “label maker”.                                              | Object | SEV-3    |
| INC-016 | Out of Sync              | The office clock is gone from the wall. Three meetings have not ended since.                                       | Object | SEV-3    |
| INC-017 | You’re on Mute           | Nadia presented for forty minutes on mute. Everyone nodded.                                                        | Person | SEV-3    |
| INC-018 | Invalid Password         | Uwe has been locked out since eight. The password is right, and it is wrong every time.                            | Person | SEV-2    |
| INC-019 | Still Onboarding         | Finn has been in onboarding for six weeks. The office tour has been moved again.                                   | Person | SEV-2    |
| INC-020 | Update 3 of 94           | Sam’s laptop began its updates two minutes before the demo. It is on update 3 of 94.                               | Person | SEV-1    |
| INC-021 | Permanent Marker         | This week’s goal is on the whiteboard in permanent marker. It is now the goal for every week.                      | Object | SEV-1    |
| INC-022 | Terms and Conditions     | Finn is reading the terms and conditions before accepting them. Nobody has ever done that before.                  | Person | SEV-3    |
| INC-023 | Minimum Order            | Somebody ordered paper clips for one desk. The parcel came on a lorry of its own.                                  | Object | SEV-4    |
| INC-024 | Left Unlocked            | A laptop was left unlocked for two minutes. It has promised cake to the whole office.                              | Object | SEV-3    |
| INC-025 | Room Temperature         | The air conditioning is at 16 degrees and its remote is gone. The two o’clock meeting is wearing coats.            | Object | SEV-3    |
| INC-026 | Honest Feedback          | Arne asked for honest feedback and handed out sticky notes. By noon the wall was full.                             | Person | SEV-2    |
| INC-027 | Do Not Touch             | Production has been running perfectly since noon. Nobody knows why, and nobody dares to ask.                       | Object | SEV-1    |
| INC-028 | The Good Scissors        | The good scissors are gone. All the bad scissors are still here.                                                   | Object | SEV-4    |
| INC-029 | Decaf                    | The coffee pot has been on decaf for three weeks. Nobody noticed until somebody read the tin.                      | Object | SEV-3    |
| INC-030 | In Person                | Piet travelled four hours to a meeting in person. Everyone else dialled in.                                        | Person | SEV-3    |
| INC-031 | Looks Good to Me         | A change of 4,000 lines went into the main branch after a review of nine seconds. The only comment is a thumbs up. | Object | SEV-2    |
| INC-032 | Quick Question           | Lena needed one quiet hour. Nineteen people have asked whether this is a bad time.                                 | Person | SEV-2    |
| INC-033 | Under Ten Euros          | Rosa claimed 4.80 for a train ticket. The expense form now runs to eleven pages.                                   | Person | SEV-2    |
| INC-034 | Fruit Day                | The fruit bowl was filled at eight. By nine only one pear was left. It is last week’s pear.                        | Object | SEV-4    |
| INC-035 | Fire Drill               | The toaster set off the alarm at 12:04. The whole office stood in the car park because of one slice.               | Object | SEV-3    |
| INC-036 | Your Call Is Important   | Bo has been on hold to the support line since nine. By now Bo knows the tune by heart.                             | Person | SEV-3    |
| INC-037 | Inovation                | Three hundred company shirts arrived with “Inovation” on the front. The trade fair is tomorrow.                    | Object | SEV-2    |
| INC-038 | Sort A to Z              | The budget is two million out. Somebody sorted one column, and only that one.                                      | Object | SEV-1    |
| INC-039 | Volunteers               | Theo missed one meeting. Theo is now organising the summer party.                                                  | Person | SEV-2    |
| INC-040 | Kindly                   | The note at the sink asked everyone, kindly, to wash up. By lunch it had been corrected in red.                    | Object | SEV-3    |
| INC-041 | World’s Best Boss        | Walter’s “World’s Best Boss” mug is gone. Walter had bought it himself.                                            | Object | SEV-4    |
| INC-042 | Sorry You’re Leaving     | The farewell card has been going round since March. The colleague has left and since come back.                    | Object | SEV-2    |
| INC-043 | Any Other Business       | The new assistant took the minutes. It gave nine tasks to somebody called Um.                                      | Object | SEV-2    |
| INC-044 | Inbox Zero               | The company inbox had 48,000 unread emails last night. This morning it has none.                                   | Object | SEV-2    |
| INC-045 | Insert Quote Here        | The press release is out. Walter’s quote in it is “INSERT QUOTE HERE”.                                             | Object | SEV-1    |
| INC-046 | Chance of Rain           | The office umbrella is gone from its stand. It started raining at five.                                            | Object | SEV-3    |
| INC-047 | Suggestion Box           | The suggestion box was empty for a year. This morning it is full, with every note in the same handwriting.         | Object | SEV-3    |
| INC-048 | Lunch Break              | Jo’s lunch break was booked over. So was the one Jo moved to three o’clock.                                        | Person | SEV-2    |
| INC-049 | Hot Desk                 | Ines booked a desk for today. The app says it is free. The desk says otherwise.                                    | Person | SEV-2    |
| INC-050 | Auto-Renew               | The company’s web address expired at midnight. The reminder went to somebody who left in 2019.                     | Object | SEV-1    |

Targets, culprits and reveal lines are in the incident briefs under Content (those of INC-003 and INC-012 to INC-050 only in their files until they have been played); floor plans, clues and final wording come from the generator and the hand edit.

### Onboarding: INC-000 and INC-001

New players learn the game in two steps: **INC-000 Day One** teaches every rule with guidance, and **INC-001 The Missing Yoghurt** is the first real incident, played alone but with free hints.

**INC-000 Day One, “Ask around”.** It is the player’s first day at the company, and their welcome laptop is missing (it was never ready on day one, as usual). It is a first day more than a lesson: the ghost, who had the desk before, shows the player round, and they ask the others one by one where they were. Each answer is one statement and brings the one rule it takes to use it. At the end the player knows who was alone with the laptop.

- Board: 4×4 with 3 rooms (reception, IT corner, kitchen) and 3 people plus the laptop, so the rules can be seen at a glance.
- It solves with the first three techniques of [puzzle-design.md](puzzle-design.md): read a statement, one cell left, line lock. The X is the main tool. One cell is out only because of a wall.
- The ghost is a whole figure that floats over the screen and points at what it talks about: cells, a statement, a face, a button. It pushes nothing aside, hides neither what it points at nor what the step needs, and a press beside it goes through. It moves with what it says, not with what the player does. It has one size everywhere, beside the faces too; only put away in the corner it is small.
- **One statement at a time.** Each appears when the ghost gets to it. In every other incident all of them are there from the start.
- **Two kinds of bubble:** one only explains and has a Next button, the other waits for the player to do something. The one that waits can be closed (Close, Esc or G); the ghost then stays small, in the corner on a phone and right before the question on a wide screen, a press or G brings the bubble back, and what it asked for still counts. The one that explains goes on with Next (G); there Esc opens More, so nothing is skipped by accident. So no bubble leans on the one before. A step the board already shows is skipped.
- It cannot be failed: the ghost explains a mistake and nothing is counted. It judges by the statements heard so far, never by the solution, so it gives nothing away.
- Each person can be picked only once their statement is put to use. Placed earlier, they could stand on the very cell the ghost asks about. Hint is off until all statements are there.
- It can be skipped from the first bubble (“Skip Day One”, without a question) and from More, and replayed.

The beats, in order; texts, targets and mistakes are in `src/incidents/day-one.ts`:

1. **Your desk.** The player looks for their desk and learns to move.
2. **What is missing** and **the goal**: the laptop is gone, and someone was alone with it. The laptop counts as one of the cast.
3. **Furniture.** The player tries to put Jo on the desk, which refuses.
4. **Read a statement.** “Jo was sitting on the sofa.” There is one sofa, so Jo is placed, and the row and column go dark: one person per row, one per column.
5. **The first X.** “Uwe was by a window.” Two cells have one, both in the top row. Uwe takes that row either way, so its last cell gets an X.
6. **Beside, and walls.** “Finn was beside a plant.” The ghost points at a cell that touches a plant through a wall: it does not count.
7. **The second X.** Finn’s two cells share a column. The ghost says which cell to cross out, but points only at those two, so the player finds it.
8. **One cell left.** Uwe has one window left. Then the laptop. The ghost says that things are always on the floor, never on a chair or other furniture, and the player places it: “The laptop was in the IT corner.”
9. **Alone.** The player places Finn without help; the ghost points at Hint.
10. **Who was it?** Everything fits, the ghost asks, and one press on a person is the answer.
11. **Reveal,** and a word about a missing yoghurt: INC-001 unlocks.

Undo is explained when something goes wrong. Ticking statements off comes in INC-001, in other words where the game does it itself: then once the first statement has ticked itself, and the ghost points at that one. A maybe comes in the first SEV-2 or SEV-1 the player opens, whichever that is, since after INC-001 every incident is open.

**INC-001 The Missing Yoghurt.** The first full 6×6 incident; the ghost no longer explains each step. It says one line on opening and one after the first placement, and otherwise waits to be asked. Such lines float, never block play, and are said once per player, also to someone who skipped Day One. A line goes when the player closes it, places someone, asks for a hint or does what it says. Five more come later: what “beside” means, that sitting there counts too, the first time someone whose statement says it is picked, by the player or the game, with that statement lit; on opening the first SEV-2 or SEV-1, unless the player has already made a maybe; instead of the first hint that would be counted, so that press costs nothing; and how to move someone, after an Undo of the next person’s placement right after another, which usually was meant to move the first; and that the numbers are keys, the fourth time in one incident the mouse picks someone by their face and no number was pressed there. All are in `src/incidents/ghost-lines.ts`. Hints are free and unlimited, and a short rules card can be opened at any time. From INC-002 on, hints stay unlimited but are counted on the postmortem card.

## Puzzle logic

The puzzle is a pure TypeScript library inside the game’s package (`packages/postmortem/src/lib`), with no UI and tested with the Node test runner, the same way Pushback keeps its rules in `src/lib`. One deduction engine checks, solves and generates incidents and gives the hints, so hints and difficulty always agree with the rules.

### Rules

1. The board is a square grid: 6×6 for incidents, 4×4 for onboarding, 9×9 after the MVP. Rooms divide the board; every cell belongs to exactly one room.
2. The cast has as many members as the board has rows: the suspects plus the **target**. The target is a person (the colleague something happened to) or an object (the yoghurt, the roadmap) and is placed like everyone else. The game never calls anyone a victim.
3. Every row and every column holds exactly one cast member.
4. Cells with blocking furniture hold nobody; seats and plain floor can be occupied.
5. Every clue is true.
6. The target shares its room with exactly one suspect, the **culprit**, and with nobody else. This is a rule like the others: players and both solvers may use it while solving, as in Murdoku. Every incident has exactly one solution and exactly one culprit.

“Beside” means directly left, right, above or below. Following [Murdoku](https://allthings.how/murdoku-explained-how-the-murder-mystery-sudoku-puzzle-works/), it counts only within the same room: walls separate.

**Board terms**

- Rows count from the top, columns from the left: row 1 is the top row (the far wall). Each incident names its rows and columns in its file; clues use only those names. A row name reads after “was in” (“the top row”, “the second row”, “the bottom row”), a column name after “was” (“in the first column”, “in the last column”).
- “Above” and “below” mean a smaller or larger row number; “left” and “right” follow the columns.
- “By the window” means standing on a window cell. Window cells lie along an outer wall and are listed in the file.
- Furniture never crosses a room border. Every piece has its own id, so two desks side by side are two pieces.
- “Beside” counts within the same room for people and furniture alike.
- A target object is a token, not furniture: it stands on a free floor cell and blocks nothing.

### Board model

- **Cell:** its room, and either nothing (floor) or one piece of furniture.
- **Room:** an id, a name (“Kitchen”) and its cells. Rooms are connected areas of any shape.
- **Furniture:** a type and an instance id. Large pieces cover several cells (a meeting table over 2 cells is one instance), so a clue like “beside the meeting table” means beside any of its cells.
- **Window cells:** cells along an outer wall can be marked as windows, which allows clues like “by the window”.
- **Doors:** a closed door in the wall between two neighbouring cells of different rooms, listed in the file as the pair of cells. Every room can be reached from the entrance through doors. Decoration only: no clue names a door, and the solver and generator ignore them.
- **Entrance:** one cell on the front wall (the last row) with the way out, drawn as a closed double door in the front wall. Decoration only, like doors. Doors as clues (“was by the door”) are a later, separate decision.

### Office furniture

| Furniture               | Can be occupied | Clue wording                          |
| ----------------------- | --------------- | ------------------------------------- |
| Chair, office chair     | Yes (sitting)   | “was sitting on a chair”              |
| Sofa, beanbag           | Yes (sitting)   | “was lounging on the sofa”            |
| Desk                    | No              | “was beside a desk”                   |
| Meeting table (2 cells) | No              | “was beside the meeting table”        |
| Plant                   | No              | “was beside a plant”                  |
| Printer, copier         | No              | “was beside the printer”              |
| Fridge, coffee machine  | No              | “was beside the coffee machine”       |
| Water cooler            | No              | “was at the water cooler” (beside it) |
| Whiteboard              | No              | “was beside the whiteboard”           |
| Server rack             | No              | “was beside a server rack”            |
| Filing cabinet          | No              | “was beside a filing cabinet”         |

The list grows with the incidents; each new type needs a sprite, a name and its occupancy.

### Clue vocabulary

Every clue is one of a fixed set of types, each with parameters and a sentence template. The engine checks the type; the sentence is what players read and can be rewritten by hand as long as the meaning stays. Clues can be about suspects and about the target. Tier 1 needs one look at the board, tier 2 combines two facts, tier 3 relates people to each other.

| Type                 | Example                                        | Tier |
| -------------------- | ---------------------------------------------- | ---- |
| In room              | “Jo was in the meeting room.”                  | 1    |
| Not in room          | “Bo was not in the kitchen.”                   | 1    |
| On furniture         | “Rosa was sitting on a chair.”                 | 1    |
| Row or column        | “Lena was in the top row.”                     | 1    |
| By the window        | “Theo was by the window.”                      | 1    |
| Beside furniture     | “Ines was beside a plant.”                     | 2    |
| Not beside furniture | “Sam was not beside the printer.”              | 2    |
| Room count           | “Exactly two of the cast were in the kitchen.” | 2    |
| Alone                | “Finn had a room to themselves.”               | 2    |
| Same room as         | “Nadia was in the same room as Piet.”          | 3    |
| Different room from  | “Bo was not in the same room as Lena.”         | 3    |
| Beside person        | “Rosa was beside Theo.”                        | 3    |
| Relative position    | “Jo was in the row just above Sam’s.”          | 3    |
| Alone with           | “Piet was alone with Walter.”                  | 3    |

Row and column clues count from the picture: “in the top row”, “in the second row”, “in the last column”. Office words (“the front row”, “by the left wall”) have two readings: a front row can be the first one, and every room has a left wall. The culprit rule itself is never written as a clue; it is always deduced.

**Clue rules**

- Clues never give the culprit rule away. Alone with, Same room as, Beside person, Alone and Room count are not allowed when they involve the target or the target’s room. A validation check enforces this.
- The target only gets In room, Not in room, Row or column and By the window clues.
- Every statement has a **subject**, the person or object it is about, and is shown under that subject’s portrait. A clue relating two people belongs to the first one named.
- Statements are facts from the incident log, about someone, never spoken by them. Posture words (sat, stood, lay) appear only in On furniture clues.

### Deduction engine

> **How an incident should solve is in [puzzle-design.md](puzzle-design.md)**: the marking techniques, the rules every incident has to pass, and wording without ambiguity. Where it disagrees with this file, it is newer.

The engine has two solvers that share the board model and clue types.

- **Exhaustive solver** (`src/lib/solutions.ts`). Backtracking with constraint propagation counts the solutions of an incident and stops at two. It answers one question: is the solution unique? Propagation is the usual way to keep this fast on grid puzzles ([Hitori and Binairo study](https://arxiv.org/pdf/2608.00768)); 6×6 has at most 720 placements per cast member, so speed is no concern before 9×9.
- **Marking solver** (`src/lib/marking.ts`). Solves like a person and knows only what a player can see: the X marks and the people placed. The harder techniques give it a fact about one person, which it keeps only until the next X or placement. Its ten techniques and the hard rules checked with it (`src/lib/playable.ts`) are in [How a good incident solves](puzzle-design.md). The generator, the validation below and the hints build on it: each of its steps is a ready-made hint.

### Difficulty rating

An incident states its severity, and the marking solver has to finish it with that severity’s techniques; the table is in [How a good incident solves](puzzle-design.md). On SEV-4 and SEV-3 never more than two steps in a row have only one way on. This mirrors how Sudoku difficulty is rated: by the complexity of individual steps and by how the steps depend on each other ([Pelánek](https://arxiv.org/abs/1403.7373)).

### Generator

The generator works offline as a command (`pnpm postmortem:generate`, like `pnpm pushback:simulate`) and writes a draft incident file. It follows the common pipeline for deduction puzzles: build a valid solution first, then pick clues, then check how it solves ([how Griductive does it](https://dev.to/_a80b26c075279295b18e9/what-is-griductive-and-how-the-puzzles-are-made-24f5)).

1. **Floor plan.** Take the incident’s hand-made template (`src/incidents/templates/inc-001.json`): an incident file without clues, solution and generator, plus `crimeRoom` (where target and culprit meet) and the incident’s own running-gag `tails`. Every field an incident has is copied into the draft as it is.
2. **Solution.** Take the brief’s cast, target and culprit. Place target and culprit together in one room, then the other suspects at random on free cells, one per row and column, none of them in that room. The random source is seeded, so a seed always gives the same draft.
3. **Candidate clues.** List every true clue of every type for this solution.
4. **Pick clues.** Start with one statement per person and change them one at a time (simulated annealing). For Day One and SEV-4, one of them places its person on the empty board and stays. A change is kept when the marking solver gets further with the severity's techniques, when the start has more ways in and more marks behind the first placement (on a SEV-4, behind any placement), when an easier severity's techniques don't suffice, and when fewer statements are spare, so that the board would be certain without them. Left out: room counts other than “None of the cast was in …”, more than one “not” statement, and plain “chair” statements on a floor plan that has office chairs too.
5. **Trim.** Remove every second statement the solve can do without.
6. **Check and choose.** A draft that isn't sound or breaks a hard rule of [How a good incident solves](puzzle-design.md) is thrown away. Of the sound drafts from all seeds tried, the one that meets the guide's wishes best wins. It names its seed; that seed with `--tries 1` gives it again. Drafts go to `src/incidents/drafts/`, and `--steps` prints a draft's solve step by step.
7. **Edit.** A person rewrites clue sentences, intro and reveal in the incident’s voice. The checks run again on every change.

The generator never runs in the browser in the MVP; players only get reviewed incidents. Endless or daily random incidents can come later on top of the same command.

### After the MVP: room rules

Harder Murdoku scenes add rules of their own, such as only zookeepers being allowed in habitats ([Murdoku explained](https://allthings.how/murdoku-explained-how-the-murder-mystery-sudoku-puzzle-works/)). Postmortem gets office versions after the MVP, together with 9×9: “only Uwe may enter the server room”, “nobody sits in Walter’s chair”. Each becomes a rule type in the engine, so the format leaves room for an optional `rules` list per incident.

### Incident file format

Each incident is one JSON file in the package (`src/incidents/inc-001.json`), so drafts from the generator and hand edits live in the same place and show up in review as plain diffs. Rooms and furniture are drawn as rows of letters, which keeps a floor plan readable in the file itself.

```json
{
  "id": "INC-000",
  "title": "Day One",
  "severity": "onboarding",
  "intro": "Your first day. Your laptop is not on your desk. Nobody knows why.",
  "reveal": "It’s not missing. It’s being imaged. Since Tuesday.",
  "revealScene": "floor",
  "board": {
    "rooms": ["KKII", "KKII", "RRRR", "RRRR"],
    "furniture": [".F..", ".p..", "....", "ps.d"],
    "roomLegend": {
      "K": {
        "kind": "kitchen",
        "name": "kitchen"
      },
      "I": {
        "kind": "itCorner",
        "name": "IT corner"
      },
      "R": {
        "kind": "reception",
        "name": "reception"
      }
    },
    "rowNames": [
      "the top row",
      "the second row",
      "the third row",
      "the bottom row"
    ],
    "columnNames": [
      "in the first column",
      "in the second column",
      "in the third column",
      "in the last column"
    ],
    "windows": [
      [1, 1],
      [1, 3]
    ],
    "doors": [
      [
        [2, 1],
        [3, 1]
      ],
      [
        [2, 4],
        [3, 4]
      ]
    ],
    "entrance": [4, 3]
  },
  "cast": [
    {
      "id": "it",
      "character": "it"
    },
    {
      "id": "intern",
      "character": "intern"
    },
    {
      "id": "jo",
      "character": "pm-jo"
    },
    {
      "id": "laptop",
      "character": "laptop"
    }
  ],
  "target": "laptop",
  "culprit": "it",
  "clues": [
    {
      "subject": "jo",
      "type": "onFurniture",
      "furniture": "sofa",
      "text": "Jo was sitting on the sofa."
    },
    {
      "subject": "it",
      "type": "byWindow",
      "text": "Uwe was by a window."
    },
    {
      "subject": "intern",
      "type": "besideFurniture",
      "furniture": "plant",
      "text": "Finn was beside a plant."
    },
    {
      "subject": "laptop",
      "type": "inRoom",
      "room": "I",
      "text": "The laptop was in the IT corner."
    }
  ],
  "solution": {
    "laptop": [2, 4],
    "it": [1, 3],
    "intern": [3, 1],
    "jo": [4, 2]
  },
  "generator": null
}
```

This is INC-000 in full, the hand-made reference file (`src/incidents/inc-000.json`). Positions are \[row, column\], counted from 1, with row 1 the top row. Furniture letters: `F` fridge, `d` desk, `p` plant, `s` sofa, `.` floor; the full legend lives in the library. It has one solution, even without using the culprit rule, so on Day One the rule is needed only at the end. The plants teach “walls matter”: 2,3 in the IT corner touches the kitchen’s plant, but not beside it, and without the wall Finn’s cells would share no line.

The full schema has these fields: `id`, `title`, `severity`, `intro`, `reveal`, `revealScene`; `board` with two separate letter grids (`rooms` and `furniture`), `roomLegend` (each room's kind and name), `rowNames`, `columnNames`, `windows`, `doors` (pairs of neighbouring cells in different rooms) and `entrance` (one cell in the front row); `cast` (ids, characters, an optional name for this incident), `target` and `culprit`, everyone but the target being a suspect; `clues`, each with `subject`, `type`, parameters and `text`; `solution`; an optional `rules` list (after the MVP); and `generator` (seed, template). INC-000 is written by hand first, as the complete reference file for the schema and the tests.

### Validation

A test (`pnpm test`, which CI already runs) loads every incident file and fails when any of these is false:

- The file matches the schema, and every room, character and furniture letter exists.
- The stored solution follows all rules and makes every clue true.
- The exhaustive solver finds exactly one solution.
- Exactly one suspect is alone with the target, and it is the stored culprit.
- The marking solver finishes it with the techniques of the stated severity, and it keeps the other hard rules of [How a good incident solves](puzzle-design.md).
- The cast has exactly as many members as the board has rows, the target is not a suspect, and Leni is never the target.
- Every cast member has 1 or 2 statements, at least one of which names them (a room count does not, so it is never someone’s only statement), every statement uses one of its type’s fixed phrases, and no clue gives the culprit rule away.

So a hand edit that breaks an incident fails the build, the same way a changed screen fails Pushback’s checks.

## Gameplay

The player picks what to put down, a person or the X, then taps where. Both are in the cast row under the board, and one yellow frame says what the next tap does. How this was chosen, and what other games do: [placing-research.md](placing-research.md). Every action can be undone, and the game helps with bookkeeping but never with deduction unless asked.

### Placing

- Tap a portrait in the cast row to select that person, then tap a cell to place them. Tapping a placed person picks them up again; tapping their cell a second time removes them.
- Placing a person darkens their row and column for everyone else, the way Murdoku describes the rule. This is bookkeeping, not a hint: it shows only what the rules already say.
- Cells with blocking furniture refuse a placement with a short shake and the reason (“Nobody sits on a plant”).
- Seated placements show the character sitting; others show them standing.

| Selected        | Player taps                      | Result                                                                     |
| --------------- | -------------------------------- | -------------------------------------------------------------------------- |
| Anyone          | Someone else's figure            | That person is selected                                                    |
| Unplaced person | A free cell (crossed out or not) | Placed there; an X on that cell goes. The next unplaced person is selected |
| Unplaced person | A blocked or taken cell          | Refused, with the reason                                                   |
| Placed person   | Their own figure                 | Picked up: back in the cast row, still selected                            |
| Placed person   | Another free cell                | Moved there                                                                |
| The X           | A free cell, a taken one too     | Gets an X, or loses the one it has. The X stays picked                     |
| The X           | A figure                         | Refused: “Uwe is here. Pick a face to move someone.”                       |
| The X           | Blocking furniture               | Refused: “Nobody can be here anyway.”                                      |

- **The X stands apart from the cards,** by a gap wider than theirs, in their style: the X, “Cross out” and its key. On phones the words take two lines. For screen readers it is not in the cast’s group. It stays picked until the player picks a face; the game never switches away from it by itself. The statements stay with the person selected before, since an X usually comes from thinking about someone.
- **After an X is set or cleared** with a finger or the mouse, the cursor’s yellow corners stay off that cell until the cursor moves or a key is pressed. With the keyboard they stay, or the player would not see where they are.
- **When the mouse leaves the board,** the cursor goes out of sight: the corners, the “no” sign and what a press would do. Its cell is kept, and the arrows, Home, End and Tab show it again and work as always. Enter, Space and X only show it the first time and change nothing yet, since the player could not see which cell they would change. Whoever plays by keys keeps the cursor when the mouse is only nudged: it takes a press of the mouse to hide it.
- **Everyone in the row is one card:** the face, the name and a quiet line under it with their number as a small drawn key (not on touch) and “Target”, on the ground the picked person’s statements have. All cards are as wide as each other. The key stays when someone is placed, since it is how to pick them again. Chosen in [cast-names-research.md](cast-names-research.md).
- **A face fills its tile,** the same dark blue behind everyone and behind the X, with no frame: 46 CSS pixels wide on a phone, 42 at 360. Its art grows in whole device pixels, so a phone’s tile cuts a little of the empty edge around a face.
- **What is picked** has a thin yellow line, about 2 CSS pixels, right at its card’s edge, and its name in bold, so it does not depend on the colour alone. The card of someone a statement names has the same line in white, outside the yellow one when it is also picked. Someone placed has a map pin in the X’s cream enamel on the upper right corner of the dimmed face, its pixels no larger than the face’s, as is the question mark for a maybe; at the final question, where everyone is placed, the pins go. The keyboard’s focus is a line under the name.
- **What a press would do shows before it is made,** on the cell under the mouse, under a finger while it is down, or on the keyboard’s cursor: the picked person, their mark or the X, faint, between the cursor’s yellow corners. Where the press would be refused, a “no” sign stands there instead: an enamel sign, a red ring with a line through it on a cream plate, in the middle of the cell. Where it would take something away or select someone, only the cursor shows. The cursor goes along with the mouse; a finger that slides off its cell puts nothing down.
- **The target** has the word “Target” under its name.
- **The names** are one word here, the last one: “Yoghurt”, not “Nadia’s yoghurt”. Two would say too little that way and are “Label” (maker) and “Main” (branch), and “Production” is “Prod” on phones. One too long for its card is set smaller. The question, the statements and screen readers have the full name.
- **The line above the action bar** says what a tap does, where there is room for it: “Tap to place Theo, hold for an X” or “Tap for an X”. In SEV-2 and SEV-1 it is “Tap to place Theo. Not sure? Tap the ?”, and for a maybe “Tap where Theo might be”; the X tile beside the faces says enough there. A long name gets “Place Permanent marker. Not sure? Tap the ?”, so the line always fits. With everyone placed and something wrong it is “Tap someone to move them”, and a press on free floor says “Everyone is placed. Pick who to move.”

### X and maybe

- An **X** marks a cell as empty for everyone: pick the X, then tap cells. Doing it again removes it. Whatever is picked, holding a cell, a right click, or the X key on the cursor’s cell does the same.
- A **maybe** says “perhaps this person”, only in SEV-2 and SEV-1: easier incidents are solved without one, so there it would only be one more thing to learn. Tap the face of the picked person again (or press their number again, or N), and a tap on the board toggles a maybe for them; once more, and a tap places them. Picking anyone else, or the X, is certain again. The face of someone placed only picks them.
- The picked face says which it is. Certain: a solid yellow frame, “Lena”, and a muted “?” in the corner of the tile. Maybe: a dashed frame, “Lena?”, and a bright “?”. A screen reader hears “Lena, maybe, not placed”, and “Maybe Lena” or “Place Lena” on the switch.
- A maybe shows as a small face with a “?”, in a 3 by 2 slot layout inside the cell, each on a tile in the person’s main clothing colour (see Marks on the board).
- An easier board saved with maybes, from when every incident had them, keeps the “?”, so the player can take them off.
- They never change on their own, except that placing a person clears that person’s maybes. One Undo brings them back.

### Statements (clues)

- Clues are shown as witness statements. They keep one order, the incident’s own, whoever is selected: a list that moves is annoying to read. The statements that name the selected person get a lighter ground where they are, and the name in them is bold with a line under it; a name that is only looked at has the line alone.
- A box in front of each statement ticks it off as used. Ticked and open differ by shape (a tick in the box, a thin line through the text), not by colour alone. A ticked text is also quieter, beside the board and in the full list, but still easy to read, since players go back to it. The game ticks one by itself once everyone it names has a place (see below). The dotted lines under its names stay. On a phone the area to press is at least 44 by 44 CSS pixels, and no two overlap.
- Placing someone ticks off the statements about them, however they were placed: by mouse, tap, keys or a hint’s step. One that names two people waits for both. One that says something about everyone else (alone, alone with someone, room count) stays the player’s to tick, since it still rules others out. It never depends on whether the place is right. Taking someone off the board opens again what ticked itself; what the player ticked stays, and what they unticked stays open until that person is placed anew. Moving someone changes nothing. Options turn this off (“Tick off statements”, on by default), which counts from then on and changes no board.
- Looking at a statement marks the people it names, in the cast row and on the board, and puts a soft light on the room or furniture it names. With a mouse that is pointing at it (a click anywhere on it ticks); on a phone it is a tap on its text, and a second tap ends it; with the keyboard it is focus.
- A name in a statement does what its input needs. A mouse click on it ticks the statement, like a click anywhere else on it, since pointing at the line already shows its people. A tap on it shows that one person and ticks nothing. A screen reader reads where the person is (“Uwe: the top row, in the third column”), and pressing the name there says it again and shows them, also without ticking.
- Statements carry no faces: the names are underlined, and a comma or full stop never leaves its name.
- Where not all of them fit, the list moves only when it has to: to the first that names the selected person if none is in sight, to those of an open hint, and never away from the one with the keyboard’s focus.
- The full list of statements is one tap away (a window over the board on a phone, a column beside it on a wide screen).
- On a wide screen the faces, the statements and the actions stand well apart, and the keys stand under the actions, a gap below them and ending where they end. A key that has no room is left out whole. Where the window is too low for that, the spacing shrinks before a statement is left out.

### Undo and reset

- Undo and redo are unlimited for placements, X marks, maybes and ticks. A placement and the statements it ticks off are one step.
- Reset clears the board after a confirmation; hints used stay counted.

### Controls

| Action                                 | Touch                                 | Keys                                        |
| -------------------------------------- | ------------------------------------- | ------------------------------------------- |
| Select person                          | Tap portrait                          | 1 to 9                                      |
| Move on the board                      | (tap directly)                        | Arrow keys                                  |
| Place, pick up, or toggle a maybe      | Tap cell                              | Enter or Space                              |
| Mark X                                 | Pick the X, tap cells; or hold a cell | X (a right click with the mouse)            |
| Maybe on or off (SEV-2, SEV-1)         | Tap the picked portrait again         | Its number again, or N                      |
| Undo, redo                             | Action bar                            | Ctrl/Cmd+Z, Shift+Ctrl/Cmd+Z (also U and R) |
| Hint                                   | Action bar                            | H                                           |
| Take the hint’s step, while it is open | “Add the X” or “Place Uwe”            | A                                           |
| Statements, tick one                   | Action bar, tap its box               | S, then T                                   |
| Name the culprit, once everything fits | Tap them, or their portrait           | Enter on their cell, or 1 to 9              |
| Sound on or off                        | Blip Controls                         | M (Blip’s mute key)                         |
| Close window, then open More           | Close or More                         | Esc (closes the top window first)           |

Blip UI covers the frame: `Controls` holds the touch buttons in the bottom bar of the tall stage and in the corners of the wide one, `Legend` lists the keys, `Picker` runs menus, `Confirm` guards the reset. The board itself is new and belongs to the game, like Pushback’s duel screen.

### Mistakes

Two kinds of mistakes are treated differently.

- **Rule conflicts** (two people in one row, someone on a desk) are impossible to make: the board refuses them, as above.
- **Wrong deductions** (a placement that breaks a statement or the solution) are not flagged while playing. Once everyone has a place, the ghost says that something does not fit yet, never what or how much; before that, or for more, the player asks for a hint. Puzzle apps usually make live checking an option rather than the default, as Apple News Sudoku does with Autocheck ([Apple](https://support.apple.com/en-asia/guide/iphone/iph9b53d2906/ios)).

### Hints

Hints are unlimited in every incident; from INC-002 on, each one used is counted on the postmortem card. They come from the marking solver, so each hint is a step the player can see on the board as it stands, their X marks included, never a random reveal. A hint helps rule cells out. It points at a cell for someone only when that is the only one left for them, and says why; the ghost places them there only when the player asks. The ghost delivers every hint, as it whispers answers in Pushback’s buddy mode: it floats over the board, the whole figure, and points at the cell the hint is about, with a speech bubble beside it. The bubble keeps off the buttons, even where it then stands a little apart from the ghost.

A hint is one picture. The board goes dark but for the cells the step needs, and shows on them what the bubble says in a sentence or two:

- who could be where, as faint figures on cells framed in yellow
- where the X goes; when a cell is ruled out for one person only, their small face stands beside it
- the statements the step uses, lit where they are in the list, which moves to the first of them if one is out of sight

“I’ll do it myself” (Esc) closes a hint that shows a step: nobody should think the ghost has done it. A step that rules cells out for everyone also has “Add the X”; what it wrote blinks once, and one Undo takes it back. A step that finds someone’s only cell also has “Place Uwe”, with the name as on the cards: “Uwe is still missing. This is the only free cell beside the coffee machine.” It is a placement like the player’s own, whoever they have picked stays picked, and one Undo takes it back. Day One doesn’t have this button. H opens a hint and closes it, but never does the step; A does it, while its button is on show. A screen reader hears the answers with their keys after the hint’s text.

A step that first needs **a fact about one person** comes in two pictures. The first has the fact: “Walter was in the column just right of Nadia’s. So Walter fits only on these two cells.”, or on a SEV-1 a “what if”: “If Piet were here, Theo would have no cell left, so Piet wasn’t.”, with a yellow line round what would end up empty and a thin, pale dashed one round everyone the picture only assumes, so nobody takes them for placed. “What then?” (H) goes on to the X or the only cell it leads to, “Got it” (Esc) closes it. Two facts at once share the first picture. Beside a “what if”, the other fact only lights its statement. Where the fact itself leaves one cell, there is no second picture.

Where the step or its fact is **who was with the target**, the ghost asks before it says so, since the name all but gives the culprit away: “Someone was alone with the laptop. Who still fits in this room?”, with the room lit and nobody named. “Who?” (H) goes on to the answer: “Someone was alone with the laptop, and only Jo still fits in this room. So Jo was in here.” The question is one more picture, and all of them together are one hint.

If the board holds a wrong placement, the next hint says so first (“This doesn’t fit yet. Rosa was beside a desk.”), with a red frame on whoever the statement is about, before any new deduction. Then there is only “Got it”: the ghost never moves a person back.

Hint details:

- The ghost and its bubble never cover a cell the hint draws on, and as little as they can of the other lit cells, which are the reason, and of the faces. The bubble may lie over the dark part of the board or beside it. In a “what if” the ghost points at the cell of the one who would be there. On a phone the list of statements moves down by what the bubble covers, so those the step uses stay readable.
- The cursor’s yellow corners are hidden while a hint is open, until the player moves on by keys.
- A screen reader hears the sentence and the names of the cells it points at.
- Hints read the player’s X marks and the people placed.
- A wrong board that breaks no single statement gets “Someone in this room doesn’t fit yet.”, with the room lit.
- An X on a cell where someone is gets “An X in this room is wrong. Someone was there.”, with the room lit, before any new deduction.
- On a full, correct board there is no hint: the ghost asks who it was, and Hint and maybe are off.
- A hint counts once, however often it is opened, and again only when someone moved or it says something else. An X or a maybe that leaves it saying the same doesn’t count.

### Accusation

There is no button and no window: the game notices a full board by itself, and one press names the culprit.

- **The goal is always visible,** under the incident’s title: “Who was alone with the company inbox?”, with the target of the incident.
- **Once everyone has a place, the game checks the board,** 700 ms after the last one lands. Until then nothing but Undo answers, on a right board as on a wrong one, so the press that places the last person is never an answer and nothing tells early which it is. An open window holds the ghost back until it is closed.
- **The ghost hosts it,** floating over the board, the whole figure, acting out what it says; its words stay where the statements were, without a portrait, and without a tail, which would point at a face in the cast row. It waits where it covers nobody, chosen from the places alone, so it hints at no one, and presses go through it. A “no” is always its turning head, never a shake.
- **Something is wrong:** the ghost comes and turns its head, and every suspect ducks at once, the culprit too, since one who stood still would be the answer. It says “Everyone has a place, but something doesn’t fit yet. I’ve noted it on the card.”, with “Show me” (the normal hint, which counts as one) and “Keep looking” (Esc). It never says what or how much, and never who. The board counts on the result card, or filling in the last people at random and swapping until it fits would be free: each arrangement once per attempt, as soon as it is made, also through Undo, Redo and a restart. During play it costs nothing and locks nothing, and Day One does not count it. Moving anyone closes it, and the next full board is checked again; ticks and notes do not bring it back.
- **Everything fits:** the lights go down, everyone stays bright, the statements make room, the ghost comes, looks left and right (always both) and asks “Everything fits! So who was alone with the company inbox?”. Nobody can be moved, Hint and maybe are off, and Undo goes back to playing. A save with a full, right board opens at the question; there is nothing to undo then, as in any board just opened.
- **One press on a person is the answer,** without a confirmation: on their cell, on their portrait, or by their number. A press on the target or on an empty cell does nothing.
- **The ghost flies to whoever was named and points at them,** 750 ms, the same for a right and a wrong answer; only then does the answer come, in sound, words and picture. A press skips the flight. The guess counts as it is made, so an Undo on the way comes too late.
- **Wrong:** the ghost says no beside them, they duck and their light goes out for good, then it flies back to wait. “Not Nadia. The company inbox was in another room. Look again!” That is always true, since only the culprit shares the target’s room. It counts as a wrong guess, the same person pressed again does nothing, and the question stays open for the others.
- **Right:** only the culprit’s room lights up, “Finn! Alone with the company inbox the whole time.”, and the late wave plays (see “Animation”); after its 4.5 seconds the lights go out, and the reveal scene comes; a press goes there at once. The wave is for the first two cases a player solves: later, and when a case is played again, only its end plays, what it was all about answering (1.1 seconds). The clock stops with the answer, and the win is saved and reported with it: whoever closes the page while the ending plays has solved the incident. Opened again, the game goes on with the next one; the scene and the card are not shown again. Until the answer, while the ghost still flies, a closed page opens at the question again.
- Day One ends the same way, with the same question.
- A screen reader hears the doubt, the question and every answer in the live region, and while the ghost asks, each person’s cell and portrait say that a press names them.

### Postmortem result

The result screen is the postmortem of the incident. The clock runs hidden during play (more room and less pressure on a phone) and appears only here:

- A reveal scene over the whole window: the incident’s room in the dark, with the culprit and what it was about as black outlines; the lights go on, the culprit says their line, takes their last pose, a silence, and one flash, which leaves the card. A thing stands on the floor beside them, a person half behind them. A press finishes what is running (the lights, the line, the silence, the flash) and the next goes on; the card takes no press in its first 300 ms. The card comes about 11 seconds after the culprit was named, from the third case on after about 7. With reduced motion it comes at once. On the card lies the photo the flash took: the culprit with what it was about, on paper, and under it “Root cause:” and their name, in the game’s font. On a wide screen it stands left of everything else on the card, the menu included; on a phone over the text, on one too low or too narrow for that (under about 375 by 812) smaller and beside it, and with fewer than 500 rows it is shown alone for 1.25 seconds before the card.
- The card says first how it went: “Solved first try!” (nobody wrong named and no wrong full board; hints have their own row) or “Solved!”, always the latter on Day One, where wrong boards do not count. Then the scene’s last picture, who it was and why (“It was Finn, alone with the company inbox in the reception.”) and the culprit’s line. Leni cannot talk: her line describes her and is no quote, in the scene too.
- The incident ID, its severity and “best run” or “resolved” under the heading, and the numbers: time, hints used, “Wrong person named” and “Wrong full boards” (“none!” when there were none).
- The menu shows without scrolling. A small phone (under 620 rows) leaves out the incident’s title and the hint under the menu; the smallest (under 500) also the picture.
- A share text in the style of Pushback’s result card, without spoilers.
- Buttons for the next incident and the incident list.

## Presentation

Postmortem runs on Blip UI’s `Stage`, like Pushback: one pixel grid that scales in whole pixels, a wide layout on desktop and a tall one on a phone held upright. The game’s own art (board, figures, portraits, reveal) is pixel art at two image pixels per stage pixel, drawn crisp wherever one art pixel covers a whole number of device pixels, and on the board of a phone from 390 wide on, where it may not; its sizes are in stage pixels, so it lines up with Blip UI’s grid. How it looks is set under Look: one main colour and one silhouette per character tie each figure to its portrait. Everything except the board itself comes from Blip UI components, or is composed after Blip UI’s documented patterns (menu screen, filtered list, pause, options), which are guides rather than exported components. Fullscreen is wrapped around the stage by the game, as in Pushback.

### Screens

The title opens on a splash: the large logo and the call to play on the case wall. Any key or a tap brings the menu in the kit’s window, as wide as its lines, with the case wall around it; on the wide stage under a smaller logo. The splash shows once per visit to the page; whoever comes back from the incidents sees the menu. On the wide stage the title takes the whole window, the logo and the distances grow with it, and the text stays as large as on the other screens. At the bottom of both: “All characters are fictional. Any resemblance to actual persons or teams is coincidental.”, with nothing dark behind it.

On the wide stage the incidents, the briefing and the result take the whole window too, like the board: no box around them. Their windows stay as wide as they read well, stand near the middle, and the title keeps its place while the tabs change the list. The way back names its place: “Back to main menu” from the incidents, “Back to incidents” from the briefing and the result, wherever the briefing was opened. On the wide stage it is the last line of the menu, on a phone it stands only in the bar of controls. A window over a screen says “Close”. The queue is one list: longer than its window it scrolls, with a rail beside it, and the way back stays in sight. It opens on the next incident, with the one before it above. On a phone the severity is only its number under SEV, and under the list there is room for an incident’s whole description. The reveal scene grows with the window. In a window larger than 1920 by 1080 every screen grows with it, in whole device pixels: windows and words keep about the share of the window they have there.

Every screen has the same size, from the first paint on: the loading screen fills the window before the game's code has arrived. It never stays without a word: when that code fails, or is not there after 15 seconds, it says so and the player can try again, and the save stays as it is. With a mouse, scrolling near the game snaps the page so that the stage fills the window. It also rests at its own top and bottom, so the site's header and footer stay in reach. No snapping on touch devices, where it kept a swipe from reaching the header, nor where the stage may be higher than the window.

The game can be installed as an app, only the game and not the site: its page links a web app manifest of its own. Installed, only the game shows, without the site's header and footer, and inside the phone's safe areas, with the game's ground around it. It needs the network: there is no offline play yet. On an iPhone, an iPad and in Safari on a Mac the app has a save of its own, and Options say so.

A first visit goes Title, then straight into INC-000 Day One; later visits go Title, Incidents, Briefing, Board, Postmortem result, and back to Incidents.

| Screen            | What it shows                                                                                                                                                                                                                            | Blip UI parts                                           |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Title             | First the logo and “Press Enter to play” (“Tap to play”), then the menu: Continue, Incidents, How to play, Options. The version small at the top left (`lib/version.ts`), not under a window                                             | `Window` on the case wall, `Text` as the call           |
| Incidents         | The incident list as a ticket queue: ID and title under a heading per severity, and beside the title Resolved (“Done” at the row’s end on an upright phone), In progress (any board begun, a resolved incident played again too) or Next | Filtered list pattern, `Tag`                            |
| Briefing          | In the order it is needed: the target large beside the intro and the question (“Who was alone with the laptop?”), then the suspects in one row, each with their job (not shown on phones narrower than 390 px), then the menu            | `Window`, `Portrait`, `Typewriter`                      |
| Board             | The floor plan, cast row, statements, bottom bar                                                                                                                                                                                         | Game’s own board, `Controls`, `Legend`                  |
| Statements        | All witness statements, ticked or not                                                                                                                                                                                                    | `Window` over the board (tall), column beside it (wide) |
| Postmortem result | Reveal scene, the culprit’s photo, summary card, share                                                                                                                                                                                   | `Ledger`                                                |
| All quiet         | The open fridge at night, the ghost’s two lines and the call at the bottom, “Press Enter to close the fridge”, once every incident is resolved                                                                                           | `Heading`, `SpeechBubble`, `Text`                       |
| More              | A menu over the board: Names on the board and Sound as switches, How to play, Options, Restart incident, Skip Day One (there only), Leave                                                                                                | `ActionBarMenu`                                         |
| Options           | Sound, music, names, dots and ticks on the board, fullscreen (motion follows the system setting), how to install the game; from the title also Erase save                                                                                | Options pattern, `Setting`                              |
| How to play       | Three pages, also reachable from More: Rules; Furniture (what can be sat on, what fills its cell); Doors (windows too)                                                                                                                   | `TabsDialog`                                            |

### Board layout

- Board art is drawn for cells of 24 by 22 stage pixels (`CELL`, `CELL_HEIGHT`): the floor is foreshortened like everything on it, while rows and columns stay straight and equally wide, because players count them. In the tall layout the board is drawn at twice that, 48 by 44 per cell: the cells of a 6×6 take 288 of the stage’s 320 pixel width and those of a 4×4 192, so a cell is 48 by 44 CSS pixels on most phones under 390 wide. From 390 wide on (an iPhone 12, a Pixel 7) it is at least 54 by 49.5, and 64 by 59 on the largest, unless the page is lower than 640: there the statements need the room (`boardPixel`). The user chose the larger cells over even art pixels: on such a phone some art pixels are one device pixel wider than their neighbours. In the wide layout cells stay at 24 (a 6×6 building takes 166 of the 214 rows), with the frame not cropped. 9×9 after the MVP gets its own plan (32 per cell on tall, a rework of the wide layout).
- The building is larger than its cells: with the outer walls and the back wall, a 6×6 board is 150 by 166 stage pixels of art (300 by 332 on the tall stage). Figures are about 28 high in a box of 20 by 32 and furniture has a size per type; both stand 2 above their cell’s bottom edge and may rise into the cell above. The numbers live in the art manifest (see contracts.md).
- **Tall (phone upright):** incident bar on top (ID, title, severity, the goal under them), the board, the cast row, the statements, the legend and the action bar. The statements in their own order, only whole ones and only as many as fit, one of the selected person always among them; the Statements button carries their number beside its icon and opens the rest. The ghost’s speech bubble takes the statements’ place and grows upwards over the faces if it is long, so the bar never moves. No scrolling. On a short phone (a stage under 620 stage pixels high, such as an iPhone SE) the incident bar and the legend are left out of sight and the goal and the statements stand closer, so on a phone 553 high a statement of three lines still fits, and one that does not shows cut and scrolls. The selected person’s statement never gives way to an empty space; the names under the faces stay, unless the ghost’s question is so long that it covers them, when the figures wear theirs.
- **Wide (desktop and tablet):** one row across the top, on one line: the ID, the title and the severity on the left, the question on the right. It has a fixed height, taken off the board’s before anything is drawn, so nothing moves. Under it the board first. The stage is the whole window, and the board stands on the left, as large as the height left allows in whole device pixels per art pixel (on a 1x screen at a fraction, so it never drops a whole step). Everything else is one column on its right, at most 240 stage pixels wide, whose top is the board’s outer wall: the cast row, the ghost, the statements, and at the bottom the action bar, each icon over its label, and the legend. The text keeps its size, whatever the board’s. **A largest size:** a cell is at most 192 CSS pixels wide on every screen (`LARGEST_CELL`), four for each pixel of the art, or it looks coarse; Day One reaches that at about 1950 by 1100, the other incidents a little over 2560 by 1440. The text of every screen stops growing at 2560 by 1440 (`LARGEST_FILL`). Words to read stop earlier, at 16 px or the size set in the browser (`--bui-reading-max`): the statements, beside the board and in the full list, the ghost’s bubble, the names under the faces and How to play. A statement’s box stops with them, at 18 px, the area to press does not. Titles, buttons and key hints go on growing, and so does the culprit’s line in the reveal; on a phone nothing changes. In a larger window board and column stand together in the middle, no higher than the board. The floating ghost stays with them. The room under the statements stays free for the floating ghost and its bubble. The board opens in the middle of the window at once, so nothing moves under the first press. A refusal comes out of the board’s front wall.
- **Action bar:** one framed bar for every control: Undo and Redo, Hint, Statements, More. More opens a menu, a sheet from the bottom edge on a phone and a small panel over the bar on the wide stage; a window it leads to goes back to the board. The hidden clock stands still while More or such a window is open, the music plays on. The wide layout has no Statements button, since the column shows them all; where they don’t fit, “All statements” stands under them, and S opens them either way. A key stands behind the name in brackets, “Undo (U)”, and in the legend too, “move (arrows)”. No keys on touch.
- **A small window, or a page zoomed to 200%:** the tall layout at a phone’s size, higher than the window. The page scrolls to the cursor, a refusal comes out of the window’s edge and the ghost’s bubble scrolls into sight. The legend keeps to one line: move, place, cross out. The options scroll under their title where a low phone can't show every line.
- **Phone held sideways:** the game asks to turn the phone upright, like Pushback.
- Rooms are told apart by floor and walls, plus one small sign per room with its short name (Kitchen, Meeting, Open, IT corner, Boss’s), a dark plate in the room’s colour. On desktop its letters are as small as the small text beside the board, however large the board is; on a phone they are 12 CSS pixels high, 11 where 12 does not fit. It hangs at the bottom of the room: on the front wall beside the entrance where the room reaches it, else on its last strip of floor. It moves out of the way of the people on the board; where it cannot, the name tag there moves up, so no sign hides a name. In the ending the signs go out with the lights, and only the culprit’s room gets its sign back when it lights up: one left on while the ghost asks would point at the answer.

#### Marks on the board

Each kind of information has its own place in a cell, so several can show at once. All of it is pixel art on the figures’ own grid.

| Place                    | Says              | Drawn as                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------ | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The floor’s brightness   | The rule          | Taken rows and columns lose light, except the cells someone stands on. All furniture in them darkens too, so a taken row reads as one; a two-cell piece once both its cells are taken                                                                                                                                                                                                                                                                                                                                                                                                   |
| Something in the cell    | The player’s note | An X in cream enamel with a dark brown line around it, lit from the upper left, with a small shadow; a maybe as a small face with a “?”, on a tile in that person’s main clothing colour                                                                                                                                                                                                                                                                                                                                                                                                |
| The floor itself         | Pointing          | Tape: a pale blue sheet where the ghost points in Day One, yellow corners for the keyboard cursor, and in their place an enamel “no” sign, a red ring with a line through it, while the cursor is on a cell where the selected person cannot go. A soft warm light for the place a statement names, none while a hint is open. The sheet and the light lie under what stands there; the corners are drawn in front of furniture, so all four show, and behind notes, names and whoever stands there. The “no” sign is in front of them all. All only as deep as the floor a wall leaves |
| A line around the figure | This person       | Yellow while selected, white while a statement that names them or their face in the cast row is looked at                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

- Taken is told by brightness, never by colour alone. Every taken floor has about half the light of the same floor open (a contrast of 1.9 to 2.1, measured on all eleven finished floors, about the same with red-green blindness simulated), none is brighter than an open floor in another room, and its material stays recognisable. A pattern on top is a switch in Options, “Dots on taken cells”: a quiet weave of dots on the art’s pixel grid, under furniture and figures. It is off, and on from the start only when the system asks for more contrast.
- Darkening furniture is drawing only: which cells refuse a placement, and what a screen reader hears, stay the same.
- A tall figure’s head covers the lower middle of the cell above it. An X and one row of maybes stand in the middle of their cell, two rows start at its far edge, and all are drawn over that head, so it hides none of them, except while the cursor is on that figure and brings it to the front. Only a second row of faces reaches far enough down to cover some of its hair. Never more than two rows, also when a cell holds both an X and six marks: the X then stands first in line, as small as a face, and the faces of the lower row overlap.

### Cast

The cast takes nine of Pushback’s ten characters (PMs Jo, Piet, Nadia; Devs Sam, Lena, Bo; Designers Ines, Theo; Walter, the boss) and adds five: Rosa, the grande dame of design, in place of Pushback’s Kim; Finn, the intern; Uwe from IT; Arne, the agile coach; and Leni, the office dog (a pug lady). Leni is a suspect like everyone else and the perfect one for food incidents (INC-001 The Missing Yoghurt), but she is never the target. Her statements are written by others about her (“Leni was snoring in the kitchen”), and her sitting pose is lying down. The onboarding buddy is not a new character: it is Pushback’s ghost, the player’s predecessor. The ghost is never on the board, so it needs no board token. Every one of them is drawn new; Pushback’s sheets serve only as reference for how each character looks. The Gemini mockup already drew Jo from her Pushback sheet without being asked, so new poses for existing characters look feasible.

### Look

The art looks like a polished 16-bit game: clean sprites with real shading, not flat icons. It replaces look D; what carries over is one signature colour and one shape per character, and outlines in a darker tone of the colour they surround rather than black.

**One camera.** Everything on the board is seen from above and from the front, orthographic: one step of depth is drawn as long as one step of height, uprights stay upright, and nothing shrinks with distance. Every piece shows its top face above its front face. The floor lies in the same view: its tiles and boards are shorter from front to back than from side to side, and so are the light and the tape on it. Pieces face straight to the front; people may turn a little.

**One scale.** A standing adult is the ruler, about 28 stage pixels high with the hip at 12. A seat reaches the hip, a chair’s back the lower chest, a desk the hip, a fridge the head. Furniture keeps its real size within the cell instead of filling it, which leaves floor to see around it.

**One light.** It comes from the top left. Every material has three tones (light, base, shadow), and the shadow is one connected shape shifted towards blue-violet. Pieces stand on one soft contact shadow, `rgb(52, 40, 96)` at 26%, slightly to the right. There is no rim light and no glow, since figures move by shifting parts of the sprite and a rim would tear.

**People first.** Figures are the strongest thing on the board. Floors stay between 0.66 and 0.86 in OKLCH lightness, their pattern within 0.02 of the base and their seams within 0.08; wall textures are as quiet. No signature colour is yellow, Blip UI’s “look here” colour.

**Told apart without the face.** On a phone a face is a few millimetres wide, so each character has a silhouette and one large area of colour of their own, on the figure and in the portrait. Where two outlines are close, as with Walter, Bo and Uwe, their colours differ in lightness too, so they hold for colour-blind players. A new or changed character is checked beside all the others at phone size, as black shapes and in simulated deuteranopia and protanopia.

| Character | Main colour                     | Shape                                                   | Standing pose                                             |
| --------- | ------------------------------- | ------------------------------------------------------- | --------------------------------------------------------- |
| Jo        | teal and cream stripes          | short sides, hair high on top with a pink streak        | chops the air while talking                               |
| Piet      | brown vest over a checked shirt | grey hair at the sides, moustache, glasses              | a short white roll of paper under one arm, a finger up    |
| Nadia     | purple blazer                   | long silver waves over one shoulder, gold earring       | hand on the hip, phone held up                            |
| Sam       | grey-blue hoodie                | tousled black hair, orange headphones round the neck    | both hands in the pouch                                   |
| Lena      | olive jacket over a black shirt | red ponytail swinging out to one side                   | a laptop under one arm                                    |
| Bo        | rust jacket over a green check  | very wide, high grey wave of hair, pointed grey beard   | a mug in one hand                                         |
| Ines      | navy polo neck, cream trousers  | high black bun, round white glasses, wide trousers      | holds up a steel tape measure                             |
| Theo      | wine-red coat                   | the tallest and thinnest, flat-top hair, knee-long coat | hand on the chin                                          |
| Rosa      | raspberry pink hair, black cape | smooth pink helmet bob, huge ruffled white collar       | dangles colour swatches at arm’s length, unimpressed      |
| Walter    | light grey suit, dark red tie   | full grey hair, broad double-breasted suit              | on the phone                                              |
| Finn      | cream shirt, olive backpack     | a backpack wider than the shoulders                     | carries a tray of coffee cups                             |
| Uwe       | black hoodie, bright blue cable | hood up, reddish-brown beard, a coil over the shoulder  | holds the cable                                           |
| Arne      | orange body warmer              | one arm straight up with a pink sticky note             | the arm up                                                |
| Leni      | fawn coat, red collar           | a small pug, black muzzle and ears, curled tail         | sits, head tilted; lies on a seat                         |
| the ghost | pale blue-white                 | no legs, a wisp instead                                 | floats over the board with a hint; never stands in a cell |

### Art list

Every size is a box in stage pixels, set in `manifest.ts`; an image is padded to exactly twice its box and stands on the box’s bottom edge, centred.

| Asset                        | How many                         | Size                                                                                                   | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ---------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Figure, standing and sitting | 14 characters × 2 poses          | 20 by 32                                                                                               | About 28 high, Theo a little taller, Leni 14. The sitting one is drawn without a seat, thighs towards the viewer, and each sits in their own way; Leni’s lies down                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Landing picture              | 14 × 2 poses, Leni 2 each        | 20 by 32                                                                                               | The moment a figure touches down: same head, body squashed, hair, ears and hems flying up. In Leni’s second one her ears are still settling. How they are played is in contracts.md                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Target pose                  | 13 characters                    | 20 by 32                                                                                               | Sitting, and fit for a floor cell too: Walter dozing, Rosa behind a paper stack, Arne asleep under sticky notes, Piet with a suitcase on his knees, Nadia presenting with a mute sign beside her, Uwe with a padlock on his laptop, Finn behind a very thick handbook, Sam with a progress bar on his laptop, Lena with both hands on big ear defenders, Bo on hold with a red receiver between ear and shoulder, Theo with a party hat and a garland, Jo with a lunch box, a fork and a headset, Ines with a box of belongings on the knees; never hurt                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Portrait                     | 15 (14 characters and the ghost) | 24 by 24                                                                                               | Head and shoulders, 48 by 48 art pixels, filling a tile in the cast row; elsewhere through Blip’s `Portrait`: at 24 in the medium frame (briefing), at 48 in the large frame (result). The small frame shows no game art                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Person and object mark       | 14 characters and 27 objects     | 7 by 7                                                                                                 | Only the head, or the object, drawn for this size; a person’s tile takes their main colour                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Floor marker                 | 2, 3 heights each                | 24 by 22, 13, 10                                                                                       | The keyboard cursor as corners of yellow tape and a hint as a pale blue sheet. Each has a light and a dark line: one of them has 3:1 on every floor, open or taken                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Target object                | 27                               | 16 by 16                                                                                               | Yoghurt, laptop, production (a box with three green lamps and a red button, not a rack), inbox, coffee pot, roadmap, main branch (a branch in a pot), rubber duck, birthday cake (whole, no candles), remote (one button missing), parcel (closed, an arrow up), label maker (its slot empty), clock (round, stands on the floor), marker (thick, without its cap), scissors (open, on their orange handles), fruit bowl (a last pear in it), toaster (a black slice standing out), T-shirt (spread out, its print a white bar), budget (a fat green ring binder with a table on it), note (taped to a bottle of washing-up liquid, corrected in red), mug (green, a white star on it), farewell card (open, a red heart, its envelope behind), assistant (a small round robot printing a strip of paper), press release (a megaphone), umbrella (open, wine red), suggestion box (paper sticking out of its slot), web address (a globe on a stand). One shape and one strong colour each, calm inside |
| Furniture                    | 15 types and the upright table   | a box per type                                                                                         | From the furniture table; the meeting table covers 2 cells and has a second drawing for a table whose two cells run down a column. All wood shares one honey-to-brown family                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Floor                        | 11, one per room kind            | 24 by 22                                                                                               | Three rows of tiles deep, two across; the cell’s own edge is the stronger seam. Repeats with no seam, checked laid out 4 by 4                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Back wall, inside wall       | 11 each, one per room kind       | 24 by 32, 24 by 8                                                                                      | The wall’s face with its skirting, in the look of the room in front of it. The pattern repeats within a cell, so neighbours join with no seam                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Shared wall pieces           | 9                                | see `manifest.ts`                                                                                      | Top edge, side edge, and side edge with a window; the back wall’s window; the front wall, plain, with a window set into its brick face, and with the entrance; a closed door seen from the front, and one from above                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Reveal scene                 | 4                                | 480 by 270                                                                                             | Open office, meeting room, the Boss’s office, design studio: the board from twice as close, same camera, furniture and light. The middle stays empty for the culprit, and is all a phone shows                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Reveal sheet                 | All 14 people and the ghost      | 72 by 112 per cell                                                                                     | Three poses: idle, talk, win (the last word). About 95 high, Theo 105, Leni 60. The ghost’s: hover twice, point; 57 high, for hints until the floating ghost takes over                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Floating ghost               | 10                               | 33 by 38                                                                                               | The whole figure, about 28 high, over the board with a hint or at the end: hover twice, talk, point left, right, up and down, and shake its head in three pictures. The head keeps its place in every pose, the face turns; `GHOST_TIP` says where each finger ends                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Logo                         | 1                                | 104 by 38                                                                                              | The game’s name in two lines of leaning letters; Leni has stolen the yoghurt. A phone shows it larger, at whole device pixels                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Title background             | 6                                | 320 by 214, 320 by 800, 320 by 384                                                                     | The case wall: one picture for the wide stage; for the tall one the cork with the lamp from the top and the photos from the bottom, since phones differ in height. Each has a second one with only what the lamp brightens while it flares. The lamp’s light fades evenly, never in rings                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Closing screen’s background  | 2                                | 320 by 214, 320 by 800                                                                                 | The office kitchen at night with the fridge open, behind the closing screen once every incident is solved. Both stand on the stage’s bottom edge and cover it; a higher stage shows more plain wall above. Text goes where it is calm (`CLOSING_CALM`): on the wide stage between fridge and cupboards, under the night window; on the tall one above the fridge                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| The photo's paper            | 2 sizes                          | 118 by about 131; on a phone the same enlarged, about 130 to 146 wide; for a low phone 80 by about 104 | Cream paper with a strip of tape, drawn in code: its lines are art pixels, its foot follows the text. It hangs straight, since turned pixels leave the grid. The words are the game's own font on one line, on the low phone's on two; on phones 0.6 of the text's size, since larger they take over the photo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Turn your phone              | 5                                | 62 by 62, the still 84 by 42                                                                           | Over the message a phone held sideways shows: a phone with the game on it turns upright in four steps, two yellow arrows round it until it is. After three turns, and with reduced motion, a still picture: sideways, an arrow, upright                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

Rooms are told apart by floor and wall together, so neighbouring rooms always differ:

| Room          | Floor                   | Wall                          |
| ------------- | ----------------------- | ----------------------------- |
| Meeting room  | blue carpet             | pale blue panels              |
| Open space    | grey carpet tiles       | light plaster boards          |
| Lounge        | warm terracotta carpet  | rose, small dots              |
| Kitchen       | white tiles             | sand, tiled in the lower half |
| Reception     | sandstone slabs         | pale stone blocks             |
| Boss office   | dark wood               | wood panelling                |
| Design studio | light wood              | pale pink plaster             |
| Phone booth   | plain wood              | green acoustic slats          |
| Hallway       | light concrete          | pale sage plaster             |
| IT corner     | dark concrete           | blue-grey blocks              |
| Server room   | raised floor with vents | riveted metal panels          |

### How the art is made

Pixel art at two art pixels per stage pixel. Gemini paints figures, furniture, objects and portraits; floors and walls are drawn by a script straight onto the pixel grid, since only that makes them repeat exactly. So is the phone that turns upright, since a script turns its straight edges cleanly.

1. **Guide canvas.** Each piece gets a plain box of its real size on one sheet: a light part for the top face, a dark one for the front, lines for chin and seat on a figure. Gemini keeps to these sizes far better than to numbers in a prompt.
2. **Prompt.** It asks for each piece in its box, on a transparent background, with the camera, light and pixel size from Look, and shows finished sprites as the reference for style and pixel size. A sheet has at most about eight pieces; more come out finer or coarser than the rest.
3. **Cut.** A script finds each piece’s real pixel grid, which is never quite the size asked for, takes one colour per art pixel and merges near-equal colours. A piece is never resampled to fit: it is painted again, or loses single rows or columns where nothing is lost.
4. **Check.** Size against the scale above, no stray or see-through pixels, and a look at it on a real board at phone and desktop size.
5. **Pack.** `src/assets/scripts/pixel.mjs` pads each sprite to its box and writes the atlases.

The endings are drawn at one art pixel per stage pixel, since they show the office from twice as close, and are written out doubled. Furniture is sized by the people in front of it: a desk top reaches the hip of a grown-up, a cabinet the chest, the same in all four rooms. A room has one pixel size throughout: outlines one pixel wide on the plant as on the window, and nothing lies loose on a desk; monitor, keyboard and mug belong to it.

The title's background is the case wall: photos of harmless office things on dark cork, crooked and overlapping, with red thread criss-crossing between their pins, under one lamp. It is as dark as it is meant to be shown, with no veil and no band on top. Photos and thread run on behind the logo and the menu, dark enough that text over them stays readable; the logo hides no photo's motif.

The closing screen's background is the open fridge as the user approved it, unchanged to the pixel. Only plain wall is added above it, so that it covers a higher stage. It loads when that screen opens.

The logo is drawn like the board, at two art pixels per stage pixel, and larger on a phone, about 270 of the 320 stage pixels. It has space around it, so it always takes the nearest size that gives every art pixel a whole number of device pixels, on a 1x screen too (`logoPixel`).

Small changes of colour are made on the finished sprite, not by painting it again, so the pose stays the same to the pixel. The prompts are kept in `src/assets/prompts.md`.

### Animation

At 8 frames per second like Pushback (but for the late wave and the way into the menu), and every motion, the typewriter included, has a still version when the system asks for reduced motion (Blip UI’s `useReducedMotion`).

- **Idle:** tokens stand still. Later, once the figures are settled, each character gets an occasional idle animation of a few sprite frames (Walter checks his wristwatch), never a bob of the whole sprite, which players found distracting.
- **Into the menu:** a press on the title’s call answers with two blinks of the call, the logo glides to its place over the menu (on the tall stage, where it stays, it gives by three stage pixels), the lamp flares in two pulses and the menu’s window opens from its middle; it is open after 400 ms, the light is back after 550 ms. The menu takes presses from the start: one counts and ends the way at once. It moves on the browser’s own frames. Only on the way from the call: coming back to the title, or with reduced motion, the menu is there at once.
- **Place:** the figure drops into the cell from 10 stage pixels up, touches down in a landing picture of its own (knees bent, or sinking into the seat), bounces once by a stage pixel and stands or sits; row and column darken. Three frames in all. Leni settles in a second landing picture instead of the bounce. Objects and the target poses have no landing picture and drop as they are. With reduced motion the figure is just there.
- **Refuse:** what stands in the cell shakes for 3 frames, a stage pixel left and right, and the reason stands on a paper label with a red rim that points at the cell, which keeps its “no” sign as long as the label is there and the mouse is on the board; with the X picked, a cell where someone stands has none, since the sign would hide them. It comes only from a refused click, tap or Enter, never while someone aims, never covers the person who is the reason, and goes with the next key or tap. Where nothing is wrong with the cell, the label points at what to pick first; on an empty taken cell the figure that holds its row or column shakes instead.
- **Hint:** what a hint wrote on the board blinks once, over 750 ms. With reduced motion too: nothing moves, and it is the only sign of what changed.
- **Everything fits:** the lights go down over the building and its furniture in three steps, everyone stays bright. With reduced motion they switch.
- **Solved, the late wave:** all lights come on and a wave runs through the office from left to right: people, furniture and the ghost rise and land, column by column. The culprit misses it, and so does one colleague, someone else each time. Then only the culprit’s room is lit, and the culprit hops alone. Last, what it was all about answers from its own cell: the laptop snaps its lid, the yoghurt jumps, the inbox shoots up a letter, Walter snores on. The ghost makes room when it is in the way, and the cursor is off. 36 steps of 125 ms, but the wave and the hop themselves move on the browser’s own frames, along one even curve and with the same time between all columns: in steps they looked as if the game lagged. With reduced motion one still shows the lit room and the answer at its high point, for 1.75 seconds. Then the lights go out over the board, and the reveal scene and the result follow.
- **The ghost over the screen** (Day One, its later lines, hints) glides to its next place on the browser’s own frames, along one even curve, 300 to 600 ms by the way it has: in three steps it jumped up to 340 pixels at once. It points once it is there. Its words are at their new place at once and never wait for it, so a quick Next works. It does not fly in when it first appears.
- **The ghost over the building,** at the end: moves in steps of 125 ms. With reduced motion it is at once where it goes, its head turned for a no, and nobody ducks or hops.

### Sound

Sound moves into Blip UI, so components and their sounds come together for every game. Blip UI already lets components report what happened through `useFeedback()` (move, confirm, back, bump, tick, ping, and `type` with the letters a `Typewriter` step adds), but today each game has to bring the sounds itself, and Pushback’s synthesizer lives in its own `ui/audio`.

- **Each component owns its sound,** defined next to it in its own folder: the `Typewriter`’s blip lives with the Typewriter, the `Picker`’s click with the Picker, the `Stamp`’s thud with the Stamp, a `Dialog`’s open and close with the Dialog. A component used anywhere makes its sound without the game doing anything. Underneath, Blip UI gets Pushback’s chip synthesizer (pulse, triangle and noise channels, made in code, no audio files) and a sound provider that owns the audio context, the volume and the on/off settings under a key each game names. A game can switch the kit’s sounds off or override a single one through the provider, but never has to supply them.
- **Voices:** the `type` sound takes a voice (pitch and timbre per speaker), so the ghost, Leni and Walter each sound different while text types on.
- **New feedback events** for components that need them, such as a stamp landing or a notification appearing.
- **Games keep their own music and special effects** (melodies, stingers, the solved jingle) as data passed to the engine, since Blip UI holds no game data. Postmortem reuses Pushback’s effects where they fit.
- Pushback switches to the Blip UI engine in the same work package, without a change in how it sounds.

Postmortem’s own sounds:

- **Effects:** place, pick up, refuse, note, hint, a full board that does not fit (two soft low notes), one that does (three rising ones), wrong guess, solved.
- **Music:** a calm office loop on the board. It stops when someone is named, right or wrong, so its silence says nothing; after a wrong name it comes back.
- **The ending:** a tick for each step of the ghost’s flight, each louder than the last, then a low hit when it was them. The lights go out and on with a click, the culprit speaks in their own voice (everyone has one but Leni, who cannot talk), the flash has a shutter, the photo lands with a rustle, and the solved tune ends it. A press that skips a part ends its sounds too.
- Sound and music each have their own switch in Options; sound stays off until the player turns it on, and the setting lives under its own key outside the save, as in Pushback.

## Content

Postmortem writes like Pushback: dry, short, and about situations everyone with an office job has sat through. Pushback’s lines follow fixed rules (under 70 characters, no names, readable out of context, checked by a test); Postmortem adopts the same idea with rules of its own.

### Tone

- Laugh at patterns, not at people: the meeting that never ends, the deploy on Friday, the fridge with names on everything.
- Every incident must be funny without software knowledge. Software incidents keep their jargon, but the situation explains it (“production went down” needs no glossary).
- No real companies, products or people. Leni is never harmed.
- Nobody dies or gets seriously hurt, and nothing hints at it: no death, murder, real injury or accident, not as a joke and not as a euphemism. Small everyday slapstick is fine, the kind nobody would call an injury: a lip burnt on too-hot coffee, a paper cut, a toe stubbed on the printer. Things that happen to people stay harmless office mishaps: fired, sent home, stuck in a meeting, snowed under with work, asleep at their desk, holiday cancelled. The game never calls anyone a victim. The title Postmortem stays, read as the office term for a project review.
- British spelling, like Pushback.

### Statements

- One sentence, under 70 characters, in past tense, naming people by name.
- A statement carries exactly the fact of its clue and nothing else. The joke sits in the wording, never in the fact: “Bo was beside the fridge, as always” is fine; “Bo was probably near the fridge” is not.
- Each clue type has fixed phrases, kept in the library (table below). A test checks that every statement contains one of its type’s phrases with the right names filled in, so a rewrite cannot quietly change the meaning. A running-gag tail after a comma is allowed as long as it adds no fact (“Bo was beside the fridge, as always”).
- Rows and columns are named the same on every floor plan: the top row, the second row, … the bottom row; the first column, the second column, … the last column. INC-000 changes with the new Day One.

The words for places, and the ones to avoid, are in the [glossary](glossary.md).

**Fixed phrases per clue type.** Curly brackets are filled from the incident: rooms, furniture, row and column names, people. Statements are about their subject, in plain past tense.

| Clue type            | Allowed phrases                                                                                     | Example                                      |
| -------------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| In room              | was in the {room}                                                                                   | Jo was in the meeting room.                  |
| Not in room          | was not in the {room}                                                                               | Bo was not in the kitchen.                   |
| On furniture         | was sitting on {a chair, the sofa}; for Leni: was curled up on {a chair, the sofa}                  | Rosa was sitting on a chair.                 |
| Row or column        | was in {row name}; was {column name}                                                                | Lena was in the top row.                     |
| By the window        | was by the window; was by a window (several window cells)                                           | Theo was by the window.                      |
| Beside furniture     | was beside {furniture}                                                                              | Ines was beside a plant.                     |
| Not beside furniture | was not beside the {furniture}; was not beside any {furniture} (several)                            | Sam was not beside the printer.              |
| Room count           | Exactly {one, two, three} of the cast {was, were} in the {room}; None of the cast was in the {room} | Exactly two of the cast were in the kitchen. |
| Alone                | had the {room} to themselves; was alone in a room                                                   | Finn had the phone booth to themselves.      |
| Same room as         | was in the same room as {person}                                                                    | Nadia was in the same room as Piet.          |
| Different room from  | was not in the same room as {person}                                                                | Bo was not in the same room as Lena.         |
| Beside person        | was beside {person}                                                                                 | Rosa was beside Theo.                        |
| Relative position    | was in the row just {above, below} {person}’s; was in the column just {left, right} of {person}’s   | Jo was in the row just above Sam’s.          |
| Alone with           | was alone with {person}                                                                             | Piet was alone with Walter.                  |

### Running gags

Every character has one trait that comes back across incidents, in statements, intros and reveals. A trait colours the wording but never decides guilt: Bo near the fridge is a joke, not evidence.

The tails that carry a trait live in `src/incidents/tails.json`, by character, and a template adds tails for its own target. From INC-022 on every incident has two or three jokes of its own, for its target and for others in its cast, and none is used in a second incident, so with 50 incidents they don’t wear out. A tail can name the clue types, room kinds and furniture it fits, and goes on a “not” statement or a room count only when it names that type, so “Bo was not in the kitchen, as always” cannot happen. The generator offers the tails that fit, and the hand edit picks one. A tail must not sound like a clue: no place or piece of furniture, nobody else nearby, no direction, no number, nothing “on” or “under” something. “Label maker in hand” went for that reason, because it sends the player looking for a label maker.

| Character          | Trait                                         |
| ------------------ | --------------------------------------------- |
| Jo (PM)            | Turns everything into a quick sync            |
| Piet (PM)          | Has a plan for this. On paper.                |
| Nadia (PM)         | Has a slide for that                          |
| Sam (Dev)          | It works on his machine                       |
| Lena (Dev)         | Labels everything in the fridge               |
| Bo (Dev)           | Always somewhere near the snacks              |
| Ines (Designer)    | Moves things one pixel to the left            |
| Theo (Designer)    | Needs a mood board first                      |
| Rosa (Designer)    | The reason there is a round seven             |
| Walter (Boss)      | Has “one small thing”                         |
| Finn (Intern)      | Thanks everyone for everything                |
| Uwe (IT)           | Asks if you tried turning it off and on again |
| Arne (Agile Coach) | Leaves sticky notes everywhere                |
| Leni               | Snores under desks, follows food              |
| The ghost          | Remembers how it was done before they left    |

### Intro and reveal

- **Length:** all statements of an incident together have at most 380 characters, tails included, so they show at once in a 1280×800 window. A test checks it.
- **Intro:** at most two lines, written as the incident ticket. It names the target and what happened, never a suspect.
- **Reveal:** the culprit’s own line, under 70 characters: an excuse, never an apology. Leni cannot talk, so her reveal is narrated.

### Incident briefs

Each incident is briefed by hand before the generator runs: the floor plan template, the target and the culprit are chosen by the author for the story, and the generator places everyone else and writes draft statements around them. These briefs are a first draft.

| ID                               | Rooms                                                                    | Target                      | Culprit | Reveal line                                                 |
| -------------------------------- | ------------------------------------------------------------------------ | --------------------------- | ------- | ----------------------------------------------------------- |
| INC-000 Day One                  | Reception, IT corner, kitchen (4×4)                                      | The new joiner’s laptop     | Uwe     | “It’s not missing. It’s being imaged. Since Tuesday.”       |
| INC-001 The Missing Yoghurt      | Kitchen, meeting room, open space, phone booth, server room, Boss office | Nadia's yoghurt             | Leni    | Leni looks up, yoghurt on her nose. She regrets nothing.    |
| INC-002 Who Broke Prod?          | Server room, open space, kitchen, meeting room, phone booth              | Production                  | Piet    | “The plan said Friday. The plan is from March.”             |
| INC-004 Reply All                | Open space, reception, phone booth, kitchen, meeting room                | The company inbox           | Finn    | “Everyone else said thanks too. Eventually.”                |
| INC-005 Slide 97                 | Meeting room, kitchen, open space, Boss office, hallway                  | Walter (dozing)             | Nadia   | “There were only 97 slides. The appendix was optional.”     |
| INC-006 The Last Coffee          | Kitchen, lounge, open space, meeting room, phone booth                   | The coffee pot              | Arne    | “Oat milk is a valid descaling strategy. I iterated.”       |
| INC-007 Scope Creep              | Design studio, meeting room, open space, kitchen, Boss office            | Rosa (snowed under)         | Walter  | “It was one small thing. Then one more. Then a few.”        |
| INC-008 Force Push               | Open space, server room, kitchen, meeting room, lounge                   | The main branch             | Sam     | “My version was more up to date. Mine was the main one.”    |
| INC-009 Could Have Been an Email | Meeting room, hallway, kitchen, open space, phone booth                  | Arne (stuck in the meeting) | Jo      | “I only added a follow-up to align on the follow-ups.”      |
| INC-010 The Roadmap Heist        | Meeting room, design studio, open space, Boss office, kitchen            | The Q3 roadmap              | Theo    | “I didn’t steal it. I redesigned it. It’s on a mood board.” |
| INC-011 Out of Office            | Open space, IT corner, kitchen, Boss office, reception                   | Piet (holiday cancelled)    | Uwe     | “The security training was due today. It’s mandatory.”      |

Culprits are spread across the cast, and every role is guilty at least once. Anyone can be the culprit, and having been one before rules nobody out.

### Incident casts

Every incident has as many cast members as its board has rows: 5 suspects plus the target on 6×6, 3 suspects plus the target on 4×4. The culprit is listed first. Each reveal plays in one of four scenes: `floor` (the open office), `meetingRoom`, `office` (the Boss’s) and `studio`.

| ID      | Target            | Suspects (culprit first)        | Reveal scene |
| ------- | ----------------- | ------------------------------- | ------------ |
| INC-000 | The laptop        | Uwe, Finn, Jo                   | Floor        |
| INC-001 | Nadia’s yoghurt   | Leni, Nadia, Bo, Jo, Walter     | Floor        |
| INC-002 | Production        | Piet, Sam, Lena, Theo, Uwe      | Floor        |
| INC-004 | The company inbox | Finn, Nadia, Bo, Ines, Arne     | Floor        |
| INC-005 | Walter            | Nadia, Jo, Piet, Rosa, Sam      | Meeting room |
| INC-006 | The coffee pot    | Arne, Leni, Bo, Ines, Theo      | Floor        |
| INC-007 | Rosa              | Walter, Theo, Ines, Nadia, Lena | Studio       |
| INC-008 | The main branch   | Sam, Bo, Lena, Piet, Uwe        | Floor        |
| INC-009 | Arne              | Jo, Nadia, Rosa, Finn, Walter   | Meeting room |
| INC-010 | The Q3 roadmap    | Theo, Piet, Walter, Rosa, Leni  | Meeting room |
| INC-011 | Piet              | Uwe, Jo, Walter, Finn, Bo       | Office       |

Every character appears at least twice, Leni three times and never as the target, and nobody is both target and suspect in the same incident. Nadia is a suspect in her own yoghurt’s disappearance, on purpose. Lena (the Dev) and Leni (the dog) never appear in the same incident, since their names are easy to mix up.

## Platform

Postmortem copies Pushback’s setup in the repo wherever it can, so both games are built, tested and shipped the same way.

### Package and route

- Package `packages/postmortem` (`@sebald/postmortem`), depending on `@sebald/blip-ui`. It exports `Game` and a typed event, like `@sebald/pushback`.
- `src/lib` holds everything pure (engine, generator, save, events) and runs under the Node test runner; `src/ui` holds the screens; `src/incidents` holds the incident files; `src/assets` holds sheets with their Gemini sources.
- Page at `src/app/(page)/lab/postmortem`, with a `TrackedGame` client wrapper, a lab entry in `src/lib/lab.ts` (title, blurb, bento tiles for the home page) and Open Graph and Twitter images, all like Pushback’s page.
- Scripts: `pnpm postmortem:generate` for drafts, moved by hand into `src/incidents` to ship them; `pnpm postmortem:alike` for how close incidents are to each other; `pnpm postmortem:renumber` for numbering all incidents anew. Package changes get a changeset, as the repo requires.

* **No copied art.** Postmortem’s art is all its own, drawn new (see Presentation), so none of Pushback’s pixel art is copied; only the sprite loader’s pattern is. Sound is not copied either: it moves into Blip UI (see Sound).
* **Site wiring:** the root `package.json` depends on `@sebald/postmortem`, the game's page imports its styles (`src/app/(page)/lab/postmortem/postmortem.css`, a superset of the site's), and the package brings its own `tall:` and `touch:` variants and `cn` helper, with no `@/` imports. The palette goes on the stage as `--bui-*` values.

### Saving

- One versioned object in `localStorage` under `postmortem`, built like Pushback’s save: pure functions that take the storage as an argument, so tests pass a fake and the server gets an empty save. The drafts, which only the dev server and previews list (Options, “Draft incidents”, none of them locked), have an object of their own, `postmortem:drafts`; they send no events. Their numbers go on after the shipped ones, and without any draft Options has no such line.
- Per incident: status (open or resolved), the board in progress (placements, notes, ticked statements), hints used, wrong guesses, full boards that did not fit, time played and best time.
- Game-wide: onboarding done or skipped, and the options that belong to the game (sound settings stay under their own key, as in Pushback).
- **Erase save**, in Options on the title only: after a confirmation, whose first line is Cancel, all progress goes and the game is as on a first visit. The options (sound, music, names, dots, ticks) have their own keys and stay.
- Every new save version ships a migration function with a test (Pushback simply drops old versions; Postmortem must not, since progress grows). When incidents get new numbers or boards, only Day One’s progress is carried over: a run or a best time belongs to the board it was played on. When only some incidents get new statements, only those start over. An unreadable save becomes a fresh one and never stops the game. No accounts, no server.

### Progression

- INC-000 Day One comes first (or is skipped), then INC-001 The Missing Yoghurt. After INC-001 every incident is open.
- The incident list is sorted by severity. Next up is the first unresolved incident as hard as the one solved last, or harder, so someone who starts with the hard ones is not sent back to the easy ones; with none of those left, the easiest. Only the first solve of an incident counts, and never Day One’s. Every incident stays open, so nobody is stuck behind one hard puzzle.
- A resolved incident can be played again on a fresh board; its card keeps the best run (time, hints).
- The incident that completes the list, whichever it is, has “Check the fridge” as the first line on its result card, where “Next” usually stands, with the cursor on it. It opens the closing screen, “All quiet”, which leads to the list. The screen never comes by itself: “Incidents” on that card leads to the list, as on every other. The line is there again if new incidents are added and resolved. While every incident is resolved the list has the line “Check the fridge” at its foot, on every tab, which opens it: also for a save that was complete before there was such a screen. Day One counts as resolved when it was skipped.

* Continue opens the incident in progress, or else the next-up incident.
* A heading per severity says how many of its incidents are resolved, whichever tab is open, and stays at the list’s top while they pass under it. Day One only teaches, so no count has it: “17 of 50 resolved.”
* Home and End go to the first and the last incident.
* The list opens on the next-up incident. Back from an incident it stands on the tab and the row it was left on; on Open, where a solved one is gone, on the one now in its place.
* INC-000 can be skipped from its first bubble and from More; after its result comes the briefing of INC-001.
* Replaying an incident with a board in progress asks first, because it replaces that board.
* The best run is the one with fewer hints; on a tie, the faster one.
* The hidden clock stops while More or a window from it is open and while the tab is hidden.

### Events

The game reports moments worth counting as typed events (`postmortem:event`), and the page forwards them to Vercel Analytics, the same way Pushback’s `trackPushback` does: screen shown, incident started, hint used, wrong guess (`postmortem:reject`), a full board that does not fit (`board:miss`), incident resolved, onboarding finished or skipped. Vercel’s plan allows two properties per event, so events are split (for example an incident event with action and ID, and a solve event with severity and hints), and their types join AnalyticsEvents in src/lib/analytics.ts. Nothing personal is sent.

### Accessibility

- The whole game is playable by keyboard alone and by touch alone, with the same actions.
- The stage is a named region (“Postmortem, Board”) with one live region for announcements, as in Pushback.
- The board is a grid for screen readers. Each cell reads as its row and column names (the ones statements use), room, furniture and content, and hint highlights are announced in the live region: “Row 2, column 4, kitchen, chair, Jo”, or “X” where the player ruled a cell out, and “row taken” or “column taken” where the floor is dark. A placement also says how many statements it ticked and who is next, Undo and Redo what they changed: “Undone. Nadia is not placed.”
- Statements are a list; ticking one, the ghost’s question and every answer are announced.
- Nothing relies on colour alone: X marks and portrait dots have shapes, rooms have floor patterns and names.
- Focus and reduced motion come from Blip UI’s foundations.

### Tests

- **Library (Node test runner):** the engine, the generator’s same-seed-same-draft rule, the save and its migrations, and the incident checks from the puzzle logic section, including the statement phrases.
- **Game flows (Playwright, like `tests/game` for Pushback):** onboarding by keys and by taps, INC-001 solved on desktop and on a phone, a wrong guess, a hint shown and done, a “what if” in its two pictures, leaving and resuming from the save. Seeded, with the clock held, reading only roles and names so the tests survive UI changes.
- **Screenshots:** one per screen, desktop and phone, Linux only, as the repo already does for Pushback.
- The repo’s “Game” workflow also runs on changes to the Postmortem package.

Today every test and check names Pushback only, so Postmortem adds: its own folder and helpers under `tests/game/postmortem` (matching the region “Postmortem, …”), `packages/postmortem/**` in the `game.yml` paths and in the screenshot update script, and a Postmortem typecheck step in `scripts/blip-check.mjs`.

### Performance

- The marking solver also runs in the browser, for hints; on 6×6 it answers instantly. For 9×9 after the MVP it can move into a web worker.
- Incident files are small JSON and ship with the game; reveal scenes and music load only when first needed.
- Proposed budget: the first playable screen within about 1 MB of downloads on a phone (sprites as lossless WebP at two art pixels per stage pixel, so a 480 by 270 scene is a 960 by 540 image; the reveal sheets load only when a reveal starts).

### Sharing

The postmortem card offers a share text without spoilers, in the style of Pushback’s result card: “Postmortem INC-005 Slide 97, SEV-3, resolved in 6:12 with 1 hint” and the link.

### After the MVP: cloud save

Once there are many incidents, progress can move between devices without an account on sebald.me. The local save stays the default; everything below is optional for the player. It comes in two steps.

**Step 1: export and import.** Options offers “Export progress” (a file to download, or a short code to copy) and “Import progress”. Fully anonymous, no third party, about a day of work.

**Step 2: Google Drive.** Options offers “Keep progress in Google Drive”.

- The game signs in with Google in the browser and keeps one save file in Drive’s hidden app data folder, which only the game can read and which the player does not see among their files ([Google: app data](https://developers.google.com/workspace/drive/api/guides/appdata)).
- It asks only for the `drive.appdata` scope, which Google rates non-sensitive and which needs only basic app verification ([Google: Drive scopes](https://developers.google.com/workspace/drive/api/guides/api-specific-auth)). It never asks for name, email or profile, so sebald.me never learns who the player is. No server is involved.
- Needs before launch: a Google Cloud project, an OAuth consent screen and a privacy page on sebald.me.

Rules for both steps:

- **Merging, never overwriting:** when two saves meet (import, or local and Drive), a resolved incident stays resolved, the best run per incident wins, and the board in progress comes from the more recent save.
- **Local first:** every change is saved locally at once and synced to Drive afterwards. An expired Google sign-in never blocks play; the game asks to sign in again and syncs then.
- **Sign out** removes the link to Drive and keeps the local save; a separate “Delete cloud save” removes the file from Drive.

## Building

The game is built in small, finished work packages, each one verified before the next starts. Architecture and code quality are part of the work, not a later cleanup.

### Practices

- Follow the repo’s own rules first (`AGENTS.md`): pure logic in `src/lib`, UI in `src/ui`, no test-only code in the game, seeded randomness, changesets for package changes.
- Quality skills come from [pstack](https://github.com/backnotprop/pstack), the skill set Cursor’s team open-sourced; the mirror installs into Claude Code as plain agent skills (`npx skills add backnotprop/pstack`). Which skill applies where is listed under Quality skills below.
- Every work package ends with proof, not a claim: `pnpm lint`, `pnpm format:check`, `pnpm typecheck` (the root and the package’s own), `pnpm test`, `pnpm test:game` and `pnpm changeset:check`, plus `pnpm blip:check` with a base branch when Blip UI changed, and a look at the affected screens on a phone and a desktop. `blip search` needs the Blip CLI built first; the art is cut with the scripts in `src/assets/scripts`.

### Quality skills

The pstack skills each fit a phase or track. The principle skills (type system discipline, boundary discipline, prove it works, fix root causes) apply throughout.

| Where                   | Skill                                               | What it checks                                                                                                                                                  |
| ----------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Contracts               | `architect`                                         | Types, signatures and module layout are sketched before code, and the skill stays in the loop while the tracks fill them in                                     |
| Contracts               | `principle-model-the-domain`                        | Board, cast, clue and incident read like the game’s own words                                                                                                   |
| Track A Engine          | `tdd`                                               | Rules checker and solvers have cheap local tests, so tests come first                                                                                           |
| Track A Engine          | `interrogate`                                       | Adversarial review of solvers and generator: can a puzzle end up with two solutions, or a clue that gives the culprit away? Only findings proven by a run count |
| Track A Engine          | `arena`                                             | Several generator approaches built side by side, the best one kept                                                                                              |
| Track B Blip UI         | `blast-radius`                                      | What a Blip UI change could break in Pushback and the site, proven by running it                                                                                |
| Track B Blip UI         | `principle-migrate-callers-then-delete-legacy-apis` | Pushback moves to the Blip UI sound engine before its own engine is deleted                                                                                     |
| Tracks D, joins         | `create-verification-skill`                         | A project skill that plays Postmortem the way a player does, next to the Playwright tests                                                                       |
| Every work package      | `principle-sequence-verifiable-units`               | Small units, each ending in a state that can be checked, stacked so the sequence proves itself                                                                  |
| After each work package | `correct`                                           | Mistakes that keep coming back become a type, a lint or a test instead of another note                                                                          |
| TypeScript              | `typescript-best-practices`                         | Applies to every .ts and .tsx file                                                                                                                              |

**Reviews.** Claude Code's `/advisor` is deprecated (it turns off on January 5, 2027) and is not used. In its place, a fresh subagent reviews where a wrong decision is expensive: it gets the spec and the code, not the working session's reasoning, so it judges the work rather than agreeing with it.

- **Contracts:** before they are fixed, a review against `architect`, `principle-model-the-domain` and `typescript-best-practices`.
- **Track A:** before the solvers and the generator are declared done, an `interrogate` review: only findings proven by a run count.
- **Before each join:** a review of what the tracks deliver against the contracts.
- Art, content and the game shell need none beyond the usual checks.

`no-comments` is used from now on, for new code and for a cleanup before the contracts phase (below).

### Phase 0: comment cleanup

Before the contracts phase, `no-comments` cleans the existing code, so Postmortem starts in a codebase that already follows the new rule. Its reviewer deletes comments that restate the code, keeps only comments about things the code cannot change (a browser quirk, an outside limit such as Vercel’s two properties per event), and turns “do not remove” style warnings into a type, test or lint where one is cheap.

- **One pull request per area,** smallest first: the site (`src`, about 680 comment lines), Pushback (about 2,000), Blip UI (about 4,500).
- **Blip UI exception:** the doc comments on exported component props stay. Blip UI’s docs build reads each prop’s description and `@default` from them to generate the props tables, and its props snapshot test fails if one goes missing.
- **Rules updated in the same pull requests:** `AGENTS.md` and Blip UI’s `building-components.mdx` describe the new comment rule, so every later change follows it.
- **Proof:** every check, test and screenshot passes unchanged, and each pull request carries an empty changeset, since nothing behaves differently.

### Blip UI components

When the game builds an element that is not specific to Postmortem, or builds the same or a similar element twice, it belongs in Blip UI.

1. Check Blip UI first (`pnpm exec blip search <words>`).
2. If it is missing, build it as a Blip UI component in the game’s branch, following Blip’s own rules (docs page, stories, rules file, tests, changeset).
3. Open a separate pull request against `main` for that component alone, so it is reviewed and released on its own; the game then uses it from Blip UI.
4. The board and everything that knows the puzzle’s rules stay in the game.

Already known to be missing in Blip UI, each its own pull request against `main`: the Stamp letters R, T, C, U and V (for ROOT CAUSE and RESOLVED); a keyboard grid with roving focus for the board; and an action bar with game icons (undo, redo, notes, hint, list), since `Controls` takes only Back, Pause and system buttons. Worth checking early: a checklist (onboarding), a ticket row with a severity tag (incident list), and a result card Pushback and Postmortem could share.

### Work packages

The work runs in three phases: a short contract step done in sequence, five tracks that run in parallel, and three joins at the end. Each track owns its own folders, so tracks can run in separate branches (or separate Claude sessions in their own worktrees) without merge conflicts.

**Phase 1: contracts (sequential, short).** Everything the tracks build against is fixed first, as code with no behaviour behind it. What was fixed, where it lives and what changed on the way is in [contracts.md](contracts.md):

- The incident schema as TypeScript types, plus INC-000 as the reference file.
- The engine’s interface: check a board, count solutions, give the next hint.
- The save’s shape and the event types.
- The art manifest: every sprite’s name, size and pose, and the 24 pixel cell grid.
- The Blip UI component interfaces: sound provider, keyboard grid, action bar, Stamp letters.
- The empty package and its wiring: route at /lab/postmortem, CI paths, test folder; the empty game renders.

**Phase 2: five parallel tracks.**

| Track        | Owns                                                    | Delivers                                                                                                                                                              | Needs        |
| ------------ | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| A Engine     | `packages/postmortem/src/lib` (puzzle)                  | Rules checker, both solvers, incident validation, then the generator                                                                                                  | Contracts    |
| B Blip UI    | `packages/blip-ui`                                      | Sound engine with sounds attached to components, Pushback switched over; keyboard grid; action bar and icons; Stamp letters. Each its own pull request against `main` | Contracts    |
| C Art        | `packages/postmortem/src/assets`                        | All the game’s art: board figures, portraits, furniture and floor tiles, target icons and poses, reveal sheets and scenes, the logo                                   | Art manifest |
| D Game shell | `packages/postmortem/src/ui` (screens)                  | Title, incident list, briefing, More, options, saving, progression, against INC-000 and placeholder art                                                               | Contracts    |
| E Content    | `packages/postmortem/src/incidents` (briefs, templates) | Floor plan templates for every incident from INC-001 on, intros, reveal lines, running-gag tails                                                                      | Contracts    |

**Phase 3: joins.**

1. **Playable board:** placing, notes, statements, hints with the ghost, accusation and the result, built on A’s solvers and B’s grid and action bar. Placeholder art is fine.
2. **Incidents:** A’s generator turns E’s templates into the incidents from INC-001 on, which are then edited by hand.
3. **Finish:** C’s art replaces the placeholders, then animation, the music, events, sharing, the accessibility pass, game flow tests and screenshots.

The critical path runs through the engine: contracts, then solvers, then the generator and the playable board. Art (C) is the longest track but blocks nobody, so it starts on day one.

Rules for running tracks in parallel:

- Every track branches off the game branch and merges back at least daily; Blip UI pull requests go to `main` and the game branch picks them up.
- A track changes a contract only together with this spec, and tells the other tracks.
- Each track ends its work package with the same proof as always (tests, checks, a look on phone and desktop).

## Status

No product decisions are open. Every part in the inventory is specified in the sections above (puzzle logic, gameplay, presentation, content, platform). What remains is work, not decisions: writing the floor plan templates, generating and editing the 11 incidents, and making the art.

## Title

The game is called **Postmortem**: the review every office holds after a project goes wrong. It pairs with the incidents and their severity.

The title follows the Pushback pattern: one everyday office word that also describes the game. Whodunnit, Hot Desk, Desk Job and Cubicle Crimes were considered.
