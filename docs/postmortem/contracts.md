# Postmortem: contracts

Phase 1 of the spec (`postmortem-spec.md`, Work packages). This is what the five tracks build against. The game's own contracts are code in `packages/postmortem`; Blip UI's are interface sketches here, because each one lands in Blip UI as a separate pull request against `main` (Track B).

A track changes a contract only together with this file and the spec, and tells the other tracks.

## In the package

| Contract           | Where                                                                                                                                                                                                               | Owner track | State                                                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------- |
| Incident schema    | `src/lib/incident.ts` (`IncidentFileSchema`, `Clue`, `CLUE_TIERS`, `TARGET_CLUE_TYPES`, `Incident`, `parseIncident`, `parseBoard`, `checkCast`)                                                                     | A           | Built: schema, cross-checks, board model; `parseBoard` and `checkCast` shared with templates                               |
| Board model        | `src/lib/board.ts` (`Position`, `Board`, `FURNITURE` legend, `ROOM_KINDS`)                                                                                                                                          | A           | Built                                                                                                                      |
| Cast               | `src/lib/cast.ts` (`PEOPLE`, `OBJECTS`, `NAMES`, `JOBS`)                                                                                                                                                            | A, E        | Built                                                                                                                      |
| Reference incident | `src/incidents/inc-000.json`, listed in `src/incidents/index.ts`                                                                                                                                                    | E           | Built; its one solution checked by brute force                                                                             |
| Day One            | `src/incidents/day-one.ts` (`DAY_ONE_BEATS`, `DAY_ONE_FILE`, `DAY_ONE_GOODBYE` and the `Beat` types); `src/incidents/inc-000.json`                                                                                  | E           | Built                                                                                                                      |
| Ghost’s lines      | `src/incidents/ghost-lines.ts` (`GHOST_LINES`, `GhostLine`, `GhostMoment`)                                                                                                                                          | E           | Built and played (`lineFor` in `src/ui/ghost-line.ts`); the save keeps the ids already said (`said`)                       |
| Templates          | `src/incidents/template.ts` (`TemplateFileSchema`, `parseTemplate`, `TailSchema`, `parseTails`, `tailFits`); `src/incidents/templates/inc-0XX.json`, `src/incidents/tails.json`, listed in `src/incidents/index.ts` | E           | Built: INC-001 to INC-021, each checked like an incident board and proven fillable; the generator (A) reads them           |
| Board in progress  | `src/lib/play.ts` (`BoardState`, `Action`, `act`, `History`, `undo`, `redo`)                                                                                                                                        | A, D        | Built: the one place the board changes, for the player's moves and a hint's step alike                                     |
| Engine             | `src/lib/engine.ts` (`checkPlacement`, `hint`, `accuse`, `Step`, `Hint`, `Verdict`, …)                                                                                                                              | A           | Built: the rules checker, the two solvers, the hints and the accusation; shared by the board, the generator and validation |
| Save               | `src/lib/save.ts` (`SaveSchema`, `parseSave`, `MIGRATIONS`, `toSaved`, `fromSaved`)                                                                                                                                 | D           | Built: schema, migration chain, reading and writing, the board to and from JSON                                            |
| Progression        | `src/lib/progress.ts` (`statusOf`, `listed`, `nextUp`, `continueTarget`, `startIncident`, `resolveIncident`, …)                                                                                                     | D           | Built: unlocking, next up, Continue, a run's board, clock and counts, the best run                                         |
| Events             | `src/lib/events.ts` (`PostmortemEvent`, `POSTMORTEM_EVENT`); the site's `postmortemAnalytics`                                                                                                                       | D           | Types; the site forwards them already                                                                                      |
| Art manifest       | `src/assets/manifest.ts` (`CELL`, `MIN_DENSITY`, sizes, `SpriteName`, `FLOOR_STYLES`); the art by name in `src/assets/art.ts` (`ART`, `artFor`)                                                                     | C           | Built, and the game's art is in; a name still missing from `ART` is drawn as a placeholder                                 |
| Game shell         | `src/ui/` (`game.tsx`, `postmortem.tsx`, the screens), at `/lab/postmortem`                                                                                                                                         | D           | Built: title, incident list, briefing, the board wired to the save, More, options, how to play                             |
| Flow tests         | `tests/game/postmortem/` (helpers: `open`, `openWith`, `saveWith`, `choose`, `dayOne`, `storedSave`; a spec per screen)                                                                                             | D           | Built: by keys on the desktop, by taps on a phone                                                                          |

Some behaviour came forward from the tracks, because two tracks would otherwise each write their own and disagree:

- **`parseIncident`** (planned for A): D needs a real board to draw INC-000. It checks everything a file must be to be read: the schema, grid sizes, letters, connected rooms, neighbouring rooms of different kinds, furniture spans, windows on outer walls, doors between neighbouring cells of different rooms, the entrance in the front row, every room reachable from the entrance through doors, unique names, cast size, unique characters, that only the target may be an object and never Leni, that every id and position exists, that no clue relates someone to themselves, and that the target gets only `TARGET_CLUE_TYPES`. Whether the puzzle is sound (one solution, the right culprit, the severity, the statement phrases, the culprit rule never given away) is Track A's validation, added to `incident.test.ts` as the engine grows.
- **`act` and the history** (A and D): placing clears the X under the person and that person's maybes, picking up returns them to the cast row, X marks, maybes and ticks toggle, `exclude` writes without toggling, and `narrow` sets one person's maybes to exactly the cells given. A hint's step is done with `act(board, stepAction(step))`, so a hint changes the board exactly as the player would.
- **The save** (D): its schema, the migration chain and the board's JSON form, so Track A's tests and Track D's screens read the same save.

### Changes to the spec's file format

- **`roomLegend`** replaces `roomNames`: each room letter has a `kind` (which floor it gets, `FLOOR_STYLES`) and a `name` (how statements say it). Two rooms may share a kind unless they are neighbours.
- **`revealScene`** is new: which of the four reveal scenes the reveal plays in (spec, Incident casts).
- **`cast`** entries are `id`, `character` and an optional `name` ("Nadia's yoghurt"); `role` is gone, since `target` already says who the target is, and everyone else is a suspect.
- **Furniture letters:** `c` chair, `o` office chair, `s` sofa, `b` beanbag, `d` desk, `m` meeting table (two cells side by side), `p` plant, `P` printer, `C` copier, `F` fridge, `K` coffee machine, `W` water cooler, `B` whiteboard, `R` server rack, `f` filing cabinet, `.` floor. Pieces of a two-cell type join with a same-letter neighbour in the same room; every other piece is its own.
- **Clue parameters:** `rowOrColumn` has `axis` and `index`; `alone` has `room` or `null` ("was alone in a room"); `relativePosition` has `other` and `direction` (`above` is one row nearer the back).
- **Ids:** furniture pieces are `<type>-<n>` in reading order (`plant-2`); positions are `[row, column]` from 1.
- **At least one clue.**
- **Row and column names** read inside the fixed phrases: a row name after “was in” (“the top row”), a column name after “was” (“in the first column”). Every template uses the same names: top, second, … bottom row; first, second, … last column.
- **Templates** (agreed with Track E): an incident file without `clues`, `solution` and `generator`, plus a required `crimeRoom` (a room letter: the generator puts target and culprit there, alone together) and optional `tails` by cast id. The generator copies the shared fields as they are and writes `generator: { seed, template: "inc-0XX" }`. `parseTemplate` runs `parseBoard` and `checkCast`, then checks the crime room, the tails, and that at least one placement puts target and culprit alone in the crime room with the others outside it, one per row and column, an object target on plain floor.
- **Cast order:** every incident file and template lists its people in the order of `PEOPLE` (`cast.ts`), the target last; `soundness` refuses any other order. The generator writes the statements in the order of the cast.
- **Tails** are `{ text, when? }`; `when` may name clue `types`, room `rooms` (kinds) and `furniture` (types). `tailFits(tail, clue, board)` in `src/incidents/template.ts` says where a tail may go: every named filter matches, and a negation (`notInRoom`, `notBesideFurniture`, `differentRoomFrom`) or a `roomCount` only when the tail's `types` names it. The tail's `text` is the bare phrase; the statement reads "{statement without its full stop}, {text}." and drops the tail when that reaches 70 characters. The generator offers only tails that fit; the statement with its tail stays under 70 characters (Track A's statement check).
- **Reveal sprites for everyone** (Track C): `SpriteName` has `reveal/<person>` for all fourteen people, since the reveal needs the culprit at duel size. A sheet has three cells (`POSE_CELL`: idle, talk, win), each with the feet in the middle of its bottom edge. Only the ten who are a culprit somewhere have one; for the others `artFor` returns nothing until an incident needs them. The ghost's old sheet for hints beside the board is `ghost`, in use until the board shows the floating ghost (`ghost/<pose>`, below), then it goes: three cells (`GHOST_CELLS`), the head at the same place in each, pointing to the left. Endings (`scene/*`, `reveal/*`) are one art pixel per stage pixel, written out doubled, so their files still have two image pixels per stage pixel.
- **Title background** (Track C draws, Track D places): on the wide stage `title/wide`, 320 by 214 as the stage is, scaled up from its middle to cover the whole window. On the tall one two layers, each as wide as the stage: `title/tall` (cork, lamp, two photos) from the top, 800 rows, cut off at the stage's bottom, and over it `title/tall-photos`, 384 rows, on the stage's bottom edge. Sizes in `TITLE`. Never moved or scaled to reach whole device pixels: draw them crisp only where an art pixel covers a whole number of them (1.5 art pixels per stage pixel wide, 27 per 32 tall), smooth otherwise. Already as dark as they should be, with no veil and no band. Photos and thread run behind the logo and may run behind text. Text in `--bui-text` or brighter has 4.5:1 there, photos included: `wide` x 100 to 220 by y 90 to 170, and x 20 to 300 from y 196; `tall` everything from y 186. `--bui-muted` does not.
- **Upright meeting table** (Track C): `SpriteName` has `furniture/meetingTable-upright` beside `furniture/meetingTable`, drawn 20 by 41 (`sizeOf`). The board uses it when a meeting table's two cells run down a column, and the lying one when they run along a row.
- **Pixel art at two art pixels per stage pixel** (Track C, replaces painted art drawn smooth): no art comes from Pushback. Every size stays in stage pixels (`sizeOf(name)`), and each sprite's `box` holds twice that in image pixels (`MIN_DENSITY` is 2: a figure 40 by 64, a cell 48 by 44). Draw it crisp (`image-rendering: pixelated`, image smoothing off in a canvas) whenever one art pixel covers a whole number of device pixels: at the wide board's stage scale 3 on a 2× screen, one art pixel is 3 device pixels. Where it would not be whole, snap the scale down to the nearest one that is. One exception, the user's choice: the board on a phone from 390 CSS pixels wide on has cells of at least 54 (`boardPixel`), still drawn pixelated, so some art pixels there are one device pixel wider than others.
- **Portraits are 48 by 48 art pixels** (`PORTRAIT` is 24 by 24 stage pixels): one face per character and the ghost. The cast row's tiles show them without a frame (`FaceTile` in `src/ui/cast.tsx`), cutting up to 4 art pixels a side on a phone, where every portrait has only empty edge, shoulders, a hand or a hood. Blip's medium `Portrait` (the briefing; the ghost's bubble only until the ghost floats over the board) shows them at k 0.5, 24 stage pixels; the large frame on the result screen (52 outer, 48 stage pixels of art, Track B's #440) at k 1, 48. The small frame shows no game art.
- **Walls** (Track C draws, Track D places): the back wall is part of the rooms and stands on their floor (a darker shade of each room, a skirting line, walls between rooms and the outer walls running up into it), with a window in it over a window cell in row 1. Every wall is its top edge seen from above; one that runs side to side, the front wall included, also shows its face under that. Doors (between rooms) and the entrance (front wall) are closed doors, decoration only: with open gaps two rooms could be read as one. A window on a side wall is glass in its top edge, on the front wall glass in its face. The pieces are sprites, each a cell long and seamless (`WALL_SIZE`, `ROOM_WALL_SIZE`): `wall/back/<room>` and `wall/inside/<room>` for the faces, an inside wall's in the look of the room below it, and `wall/top`, `wall/side`, `wall/front` with their windows and `wall/front-entrance`. A door lies over a wall that runs on behind it: `wall/door` over a wall running side to side, its top edge and face (24 by 11), `wall/side-door` over one running front to back, seen from above, 6 wide and centred on the line, so its handles reach 1.5 into the cells either side. The board draws the rest in code: where edges meet they overlap, and the outer corners are a 3 by 3 square in the edge's colour, `#f4f0e6`; the outline round the building is one art pixel, `#5c5470`; shadows are `rgb(52 40 96)`, 22 % and 1.5 high under a face, 16 % and 1 wide to the right of a wall running front to back. Until these sprites land, the board keeps drawing today's walls in code. The building's place in the layout (desktop and phone) is Track D's.
- **Cells are 24 by 22** (Tracks C and D): `CELL` is a cell's width, `CELL_HEIGHT` its height from the far edge to the near one, and both the art scripts and the board read them. Floors, the side walls' pieces and the floor markers are `CELL_HEIGHT` high or follow from it; furniture, figures and the other walls keep their sizes.
- **Board sizes** (Tracks C and D, replaces 16 by 22 figures and furniture filling its cell): `src/assets/manifest.ts` holds every number. A figure's box is 20 by 32 (`TOKEN`), standing or sitting, and a person target's pose uses the same box; each furniture type has its own (`FURNITURE_SIZE`). All stand centred on one line, `BASELINE` (2) above the cell's bottom edge, a seated figure `SEAT_LIFT` above that; target objects stand on it too. A meeting table is centred over both its cells, the upright one standing on the lower cell's line. A figure or a tall piece rises into the cell above and is drawn over it.
- **The building's sizes** (`WALLS`): the outer walls stand outside the cells, so a 6 by 6 board's building is 150 wide and 166 high. Left and right 3; at the back a 3 px top edge and a face of 20 above row 1 plus 12 behind its furniture; at the front a 3 px top edge and a face of 8. A wall between rooms has a 3 px top edge, starting 2 above the cell line when it runs side to side, with a face of 8 into the cell below, and centred on the line when it runs front to back.
- **Landing pictures** (Track C draws, Track D plays): `landing/<id>/<standing|sitting>/1` for every cast member, the moment a figure touches down, squashed. Same box (`TOKEN`), baseline and place of the head as the pose it settles into. Shown for one step of the drop, 125 ms; with reduced motion, and for the target poses, which have none, the pose shows straight away. Leni has a second picture for each pose, `landing/leni/<standing|sitting>/2`, her ears still settling: it takes the place of the step in which the others show their pose 1 px up, unlifted, so her landing takes as long as theirs.
- **Where someone cannot go** (Track D draws and places): `NoSign` in `src/ui/marks.tsx`, an enamel sign: a red ring with a line through it on a cream plate, 17 wide in the middle of the cell, with a shadow behind it. It is a drawing of one letter per art pixel in `src/ui/no-sign.ts`, in the reds of the yoghurt and the phone and lit from the upper left like the furniture; the cream plate keeps it readable on every floor and piece of furniture. Shown only while the cursor is on such a cell, instead of `marker/cursor`, never on every such cell at once, and in front of everything in the cell.
- **The floating ghost** (Track C draws, Track D places): `ghost/<hover-1|hover-2|talk|left|right|up|down|no-front|no-left|no-right>`, always the whole figure, in one box of 33 by 38 (`GHOST`) with the head's outline in the same place, the face turned to what it points at, and nothing above the head. `GHOST_TIP` has the fingertip of the four pointing poses in stage pixels from the box's top left corner; the others have none. Keep the tip 1 short of the target for left and right, and 4 for up and down, where the head and the tail reach a little past the finger. It covers about one cell next to the one it points at: the board takes the direction that covers no sign, person or edge. While it floats, the bubble shows no portrait, so there is one ghost on screen. For a “no” it shakes its head with closed eyes: `GHOST_NO` has the eight steps of 125 ms, then it stays on `no-front`, with no hover or talk pictures, until it flies off or its words close. The face turns and the head stays, so the board never moves the picture sideways. With reduced motion only `GHOST_NO_STILL` shows, always with the ghost’s words beside it, which say the no.
- **Room signs** (Track C's rule, Track D places): `roomSignsOf(board, people)` in `src/ui/room-signs.ts` gives one sign per room, in stage pixels from the building's corner, with the room's id, so each can dim with its room in the ending. `ROOM_SIGNS` has the short name and the plate's colour; letters `SIGN_FONT` high in `SIGN_TEXT`, a rim of 0.5 in `SIGN_RIM` inside the box. `people` is everyone placed, the target too. Draw a sign above floor, furniture and figures, and under the cursor's corners, notes and name tags (person marks can reach 2 into it), and not dimmed in a taken row (it would still read at 4.5:1). `tagLift(signs, position)` is how far up the name tag of the person there moves. `roomSignsOf` takes a third argument, how large the signs are against how they are drawn, the best first; a room takes the first that fits it, whoever stands there (`scale` in the result). On the wide stage their letters keep the size of the small text beside the board (`useSignScales`), on a phone they are at least 11 or 12 CSS pixels high, with narrow sides, so six letters still fit over one cell; only a longer name in a tight place (Reception in INC-004) stays as drawn. Signs are decoration for a screen reader: each cell's label names its room.
- **Room for a sign:** a sign is 3 per letter plus 3 wide. A name of up to six letters (Open, Lounge, Boss’s, Design, Phone, Server) fits over one cell, a longer one (Kitchen, Meeting, Hallway, Reception, IT corner) needs two cells side by side in the same row, both with a wall under them. On the front wall the entrance and the windows are kept free, and what is left beside them has to hold the sign: one plain front cell beside an entrance or a window holds a name of up to seven letters; Reception and IT corner (30 wide) are safe with two plain cells side by side. `roomsWithoutSign(board)` lists the rooms without a place; it has to be empty for every incident.
- **Markers on a cell's floor** (Track C draws, Track D places): `marker/cursor/<height>` and `marker/hint/<height>`, a cell wide and 22, 13 or 10 stage pixels high (`MARKER_HEIGHTS`): the floor left free by no wall, a wall between rooms and the back wall. They stand on the cell's bottom edge, the hint under furniture and figures, the cursor in front of the furniture, so its four corners show, and behind the figure in its cell.
- **Maybes** (Track C draws the faces, Track D places them and draws the “?”): `mark/<id>` for every cast member and object, a head 7 by 7 (`MARK`), drawn for that size. It lies on a tile of 8 by 8, three to a row (more than six notes in a cell overlap, still in two rows), one row in the middle of the cell, two from its far edge, in the person's main clothing colour (`CLOTHING`: what covers most of them, not the signature colour, and no yellow); an object's tile is paper.
- **Old and new art side by side:** the board draws a figure at the size of its own box (`box` over `MIN_DENSITY`), not at `sizeOf`, so today's figures keep working until the new ones replace them. Furniture is still drawn filling its cell, and the floor plan keeps its own seat lift and door width: Track D moves all three onto the manifest in the layout pull request. The new sheets land after that one.
- **Objects** (Track C): each `object/<id>` is drawn, 16 by 16 stage pixels (32 by 32 art), for an object target standing on a floor cell and for the result card enlarged.
- **Signature colour and shape** (Track C): each character's figure, portrait and reveal sheet share their signature colour and one shape (spec, Look), so a name in a statement can point at a figure and the reader matches face and figure without relying on colour.

### Decisions made here

- **Excluding cells for one person:** a step writes X marks only when it rules cells out for everyone, since an X says the cell holds nobody. What it rules out for one person is a fact: the hint shows it, and nothing is written.
- **What a hint shows** (A computes, D draws): `showHint` returns one picture, and `next`, the second, where the step rests on facts about one person: those come first, all in one picture. Every `step` has an `action`, the one `stepAction` gives, which D offers as “Add the X” or “Place Uwe”; Day One leaves out the second, since there the player learns to place. For `wrong`, `misplaced` and `wrongNote` it is null: the ghost never moves anyone back or clears an X.
- **Hint order:** `wrong` (a broken statement), `misplaced` (a person on the wrong cell), `wrongNote` (an X on someone's cell), `file`, then `step`. `none` says that no step is in sight; no incident reaches it on a board without a mistake (tested).
- **Steps:** a step crosses cells for everyone (`exclude`, member null) or finds the only cell left for someone (`place`). What it needs to know about one person first is in `facts`, in order, and is not written on the board. A step the board already shows is skipped.
- **Hints and the board:** a hint reads the placements and the X marks, not the maybes, and leaves those as they are. No step puts anyone on a crossed cell.
- **Where a step comes from:** the marking solver, with `because`: what the player looks at to see it.
- **Onboarding** is done when INC-000 is resolved. The save (since version 2) keeps only whether it was skipped and how many of Day One's beats are done (`onboarding.beats`), so a player who leaves at beat 7 resumes there. A version 1 save's Day One left half done starts over, since its board and steps are gone; a best run stays.
- **New numbers, new save version:** progress is kept by incident id, so whenever ids or boards change (version 3 did, with the redrafted incidents and INC-003 in between), a migration keeps Day One and drops the other runs, best times and boards. The drafts' save goes through the same migrations. New statements for some incidents reset only those (`statementsAnew`; version 4 did, with INC-010, 011, 021 and 045).
- **Two meeting tables side by side** in one room cannot be told apart in the letter grid, and are refused. Put a cell or a room border between them.
- **Progression** (`progress.ts`) is pure, like the rest of the save: the screens call it from a handler, and every change is written at once. `resolveIncident` hands back the run just finished as well as the save, since the result screen shows that run while the save keeps only the best. A locked incident does not start; replaying Day One starts its ghost over.
- **The closing screen** (`closing.tsx`) comes when `isComplete(save, incidents)` turns true, and is reported as the screen `closing`. Nothing about it is saved. Its code is a chunk of its own, asked for when the last incident is resolved or from the list, and its picture loads when it opens; where the code does not come, the list opens instead.
- **Free hints:** in INC-000 and INC-001 hints are counted in the save (the `hint:use` event reports the number) but the best run is chosen by time alone there (`hintsCount`), and the result card leaves them out.
- **The save keeps the incident played last** (`last`), so Continue opens the board the player left, not just any board in progress. Added in version 1 with a default of `null`, since no save was released before it.
- **The save keeps which of the ghost's lines were said** (`said`, ids of `GHOST_LINES`), so each comes once per player. Added in version 3 with a default of none, as `last` was. The drafts' save has its own.
- **A hint is counted once per run,** by what it says and who stands where (`shownHintKey` in `shown-hint.ts`). The run in the save keeps the ones counted (`hinted`), so a tick, a note, leaving, a reload or a restart never counts the same one again. Added in version 1 with a default of none, as `last` was.
- **A full board that does not fit is counted once per attempt and arrangement** (`misses`, the arrangements in `missed`), not on Day One. Added in version 1 with defaults of 0 and none, so older saves read as none. `board:miss` reports it, and `incident:resolve` carries `misses`. `postmortem:reject` now only comes from a wrong guess (`reason: 'culprit'`).
- **A saved board keeps only what the rules allow:** `fromSaved` places everyone again through `checkPlacement`, and drops an X on blocking furniture and a mark where its person may not be (`refusingAt`, the rule a maybe and placing share). Of two people who now clash, the first one placed stays.
- **Restarting Day One** starts its ghost over with the board.
- **Day One's beats** (agreed between Tracks D and E) are plain data, no functions: what the ghost says, what it points at, how many statements are heard, who can be picked, and either `next` or a goal. Mistakes are read off the board, not off the last move, and exist only on beats with a goal, whose own line always comes first; the comments on the types say how. `src/lib/guide.ts` plays them (`advance`, `beatAt`, `mistakeOn`), pure as well. The board from before the beats lives on as a test fixture, `src/lib/fixtures/four-by-four.json`.
- **Ticked statements are saved as clue indexes,** so reordering an incident's clues after release unticks them in boards in progress (`fromSaved` drops indexes past the end). Acceptable while incidents are edited before release.
- **Whom a statement names** has one answer, `named.ts`: `namedIn` for everyone in it, `isTheirOwn` for the statement a person is the subject of. A room count (“None of the cast was in the kitchen”) has a subject and names nobody, so never read `subject` for this.
- **Statements that tick themselves off** (`tickOff` in `tick-off.ts`) are worked out after a move, from the boards before and after it, and `record` takes that as its third argument, so one Undo takes both back. `act` stays without the incident. `selfTicked`, a part of `ticked`, says which ones: those open again when their person leaves the board. Added to the saved board in version 3 with a default of none, as `hinted` was, so ticks from before count as the player's. The setting is a switch beside the save (`postmortem:ticks`), not a part of it.
- **A move is one pure step** (`step` in `step.ts`): the game and a command give the game after it and at most one fact (`moved`, `picked`, `refused`). History, who is picked, the last placement and Day One’s progress live in its `Game`; nothing in there is heard, drawn or saved. The board sends every command through `send`, and `onMoved` turns the fact into sound, words, save and the ghost’s line, in one order. A new consequence of a move goes into the step if Undo has to take it back, into `onMoved` if not
- **Statement phrases** (the spec's fixed phrases per clue type) are Track A's, in `src/lib`, shared by validation, the generator and the hints. Track E writes against the spec's table until then. Clue tiers are already fixed in `CLUE_TIERS`.

## Blip UI interfaces (Track B)

Each lands as its own pull request against `main`, with Blip UI's docs page, stories, rules file, tests and changeset. These are the shapes the game builds against; Track B may refine names, then updates this file.

### Sound provider

Pushback's chip synthesizer moves into Blip UI. Each component owns its sound, next to it (`picker/picker.sounds.ts`); the guide is Blip UI's "Guides/Sound" page.

```ts
/** What happened, as today, plus the new moments */
type FeedbackEvent =
  | 'move'
  | 'confirm'
  | 'back'
  | 'bump'
  | 'tick'
  | 'ping'
  | 'type'
  | 'stamp'
  | 'notify'
  | 'open'
  | 'close';

/** useFeedback()'s play: the text and who speaks it are for `type` only */
type Feedback = (event: FeedbackEvent, text?: string, voice?: Voice) => void;

/** One note on the NES's channels, `at` seconds into its sound */
type ChipNote =
  | {
      channel: 'pulse';
      at: number;
      duty: 0.125 | 0.25 | 0.5;
      midi: number;
      seconds: number;
      volume: number;
      slideTo?: number;
      vibrato?: number;
    }
  | {
      channel: 'triangle';
      at: number;
      midi: number;
      seconds: number;
      volume: number;
      slideTo?: number;
    }
  | {
      channel: 'noise';
      at: number;
      seconds: number;
      volume: number;
      rate: number;
      metal?: boolean;
    };

/** A sound as data: chip notes, no audio files; `duck` dips the music under it */
interface Effect {
  notes: readonly ChipNote[];
  duck?: { depth: number; ms: number };
}

/** A speaker's blip a letter: the notes, each pitched note raised by the letter's step of `lilt` */
interface Voice {
  notes: readonly ChipNote[];
  lilt?: readonly number[];
}

interface SoundSettings {
  sound: boolean;
  music: boolean;
}

interface SoundProviderProps {
  /** localStorage key for the settings, outside the game's save: 'postmortem:sound' */
  storageKey: string;
  /** Replace one of the kit's sounds, or silence it with null; `type` is the voice of a line that names none */
  overrides?: Partial<
    Record<Exclude<FeedbackEvent, 'type'>, Effect | null> & {
      type: Voice | null;
    }
  >;
  children: ReactNode;
}

/** The game's own effects and music, as data passed in (`Piece` is Blip UI's music notation, moved from Pushback) */
declare function useSound(): {
  effect(effect: Effect): void;
  music(piece: Piece | null, options?: { quiet?: boolean }): void;
  /** Stop the music at once */
  cut(): void;
  /** Bring in the music's tracks up to this layer */
  layers(layer: number): void;
  /** Silence the music while the game is paused */
  pause(paused: boolean): void;
  settings: SoundSettings;
  setSettings(next: SoundSettings): void;
  /** All off, or back on as it was, as M does */
  toggle(): void;
};
```

- Sound and music start off; the audio is made on the player's first key or tap. The provider takes M (mute) on every screen, except while typing in a field.
- Settings read the name Pushback stored the sound switch under (`effects`), so its players keep their choice.
- A sound that could repeat is asked for on the part: `sound` on `Typewriter`, `Timer` and `Stamp`. `Dialog` plays `open` and `close`, a notification `notify`.
- `Typewriter` gets a `voice?: Voice` prop. `FeedbackProvider` stays until Pushback has moved over, then goes (migrate callers, then delete).

### Keyboard grid

A grid with roving focus: one tab stop, arrows move, the screen reader reads it as a grid.

```tsx
<Grid
  aria-label="Floor plan"
  rows={6}
  columns={6}
  active={[2, 4]}
  onActiveChange={setActive}
>
  <GridCell
    row={1}
    column={1}
    aria-label="the window row, by the left wall, kitchen, fridge"
    onPress={place}
    onLongPress={cross}
  >
    {/* the game's own drawing */}
  </GridCell>
</Grid>
```

- Names follow the kit: flat exports (`GridCell`, `ActionBarButton`, `ActionBarToggle`, as `TabList`/`Tab`), and `aria-label` for a name only assistive technology hears. `ActionBarButton`'s `label` stays: it is shown.
- `active` is controlled (`[row, column]` from 1, type `GridPosition`); arrows stop at the edges.
- Enter and Space call `onPress`; a long press on touch, or a right click, calls `onLongPress`. A press makes the cell active first. Other keys (X, N, 1 to 9) are the game's, through `useKeys`.
- The kit draws the focus mark; the cell draws nothing for focus itself.

### Action bar

The game's own row of buttons on the tall stage (Undo, Redo, Hint, Statements), beside `Controls`. `ActionBarToggle` is for a button that stays on; the game has none at the moment.

```tsx
<ActionBar aria-label="Actions">
  <ActionBarButton
    icon="undo"
    label="Undo"
    keys="U"
    onClick={undo}
    disabled={!canUndo}
  />
  <ActionBarToggle
    icon="notes"
    label="Notes"
    keys="N"
    pressed={notes}
    onPressedChange={setNotes}
  />
</ActionBar>
```

- New `PixelIcon` names: `undo`, `redo`, `notes`, `hint`, `list`.
- `keys` shows in `Legend` on a keyboard and is the button's shortcut text; the binding itself is the game's.

### Stamp letters

`Stamp` gains R, T, C, U and V, so it can say ROOT CAUSE and RESOLVED. No change to its props.
