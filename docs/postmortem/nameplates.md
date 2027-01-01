# Nameplates

One nameplate for rooms, people and things, as a part of Blip UI, with a special one for the target. “Today” is what the code did before, “Proposed” what was decided and built. “To try” lists what only a picture can settle.

## Today

There is no shared nameplate. Four pieces of code draw one, each its own way:

| What                           | Where                                       | Looks like                                                                                | Letters, desktop 1280×800 / Pixel 7 |
| ------------------------------ | ------------------------------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------- |
| A room’s sign                  | `Sign` in `floor-plan.tsx`, `room-signs.ts` | A flat plate in the room’s colour, a half-pixel dark rim, cream letters                   | 12 px / 13.7 px                     |
| A person or thing on the board | `NameTag` in `floor-plan.tsx`               | A flat box of ink at 85%, no rim                                                          | 15 px / 11.6 px                     |
| A name under a face            | Blip UI’s `FaceName`                        | Bare text                                                                                 | 13.6 px / 10.7 px                   |
| “Target”                       | `cast-row.tsx`, twice                       | Desktop: quiet text beside the key. Phone: `TargetTag`, another ink box, over the picture | 10.4 px / 10.5 px                   |

### Faults

1. “Nadia’s yoghurt” breaks into two lines on the board and hides most of the yoghurt, on desktop and phone.
2. On a phone a room’s sign can push the name above it up over the figure: “Leni” lies across her head, over the kitchen’s sign.
3. On the board nothing says who the target is. Only the cast row does, in its smallest text.
4. “Target” is said in two places and two looks, and on a phone it covers the picture.
5. The ink box is see-through, against Blip UI’s rule of opaque colours, so its contrast depends on what is under it.

### Requirements it meets, and has to keep

**Where it is**

- A room’s sign hangs at the bottom of its room, on the front wall where the room reaches it, never over the entrance, a window or another room’s floor. It moves out of people’s way (`roomSignsOf`). Every room of every incident, draft and template has a place for one (`signs.test.ts`).
- A figure’s name stays inside its own cell’s width, so it covers no furniture beside it.
- No sign covers a name: the name moves up (`tagLift`).
- Signs lie over the figures and under the player’s own marks.

**How large it is**

- `room-signs.ts` places signs before anything is drawn. It has to know a plate’s size from its text alone: 3 stage pixels a letter, 6.5 high. Up to six letters fit one cell, more fit two.
- Desktop: a sign’s letters stay as small as the small text beside the board, however large the board is. Phone: 12 CSS pixels, or 11 where 12 doesn’t fit.
- A long name gets smaller letters. A word never breaks.
- The names in the cast row all have the size the longest one needs (`FaceName`).
- On low phones the names under the faces are left out. The target has to be marked there too, which is why “Target” is on the picture (tested at 375×553).

**When it shows**

- Signs always, except where the lights are out: in a hint or the ending, only the lit room keeps its sign. One left on would give the answer away. It fades in three steps, and not at all with reduced motion.
- A figure’s name when the figure is selected, or everyone’s with “Names on the board” (L). On phones also at the final question, where the row is covered or has no names.

**Reading it**

- Signs read at 7:1, and at 4.5:1 in a taken row, which is dimmed (tested for all eleven rooms).
- All of them are hidden from screen readers. The cell’s label names the room and the person, and the face’s label says “, the target”.
- The sign’s short words are a rule of the glossary: no two rooms share a name or its first word.

## Proposed

### The component: `Nameplate` in Blip UI

```tsx
<Nameplate>Nadia</Nameplate>
<Nameplate variant="place">Kitchen</Nameplate>
<Nameplate variant="special">
  Yoghurt
  <KeyCap aria-hidden>6</KeyCap>
</Nameplate>
```

| `variant` | For                                                  | In Postmortem                                                |
| --------- | ---------------------------------------------------- | ------------------------------------------------------------ |
| `default` | Who or what this is                                  | People and things in the cast row and on the incident screen |
| `badge`   | The same over a scene with places in it, light       | People and things on the board                               |
| `place`   | Where this is                                        | Rooms                                                        |
| `special` | The one everything is about, at most one on a screen | The target, person or thing                                  |

- **One construction for all four:** an opaque face, a light edge along the top, a shade along the bottom, a dark rim with its corners cut by one pixel. `special` has a shape of its own as well, so it is never told by colour alone.
- **Not for** a state (`Tag`), a result (`Stamp`), or anything that can be pressed.
- **Colours are tokens:** `--bui-nameplate`, `-light`, `-shade`, `-foreground`, and the same for `-badge` and `-special`. A game sets them on its stage, and Postmortem on each room’s sign for that room’s colour. No colour prop.
- **It can show a key** (decided), the shortcut for what it names. That is a `KeyCap` as a child, which Blip UI has already: no `Key` component to build, and no prop. The plate gives it its room (`gap-related`, by `data-slot="key-cap"`) and colours that show on its face, since today’s are made for a window. The key goes away on touch, as everywhere, and the plate closes up. The game binds the key and the control names it in `aria-keyshortcuts`, outside the button (rules C-KEY-CAP-1 and 2).
- **`special` is a brass plaque** (decided): a brass face, dark engraved letters, a screw at each end. The screws are the shape that tells it apart.
- **It can have a second line** (decided, P170): a job under the name on the same plate, a `NameplateInfo` as a child. The plate reaches as far over the portrait as one with a single line; a long job never makes the name smaller. Only the suspects on the incident screen have it, the cast row keeps names alone.
- **It places nothing.** The board, a `Face` and a scene place it by `data-slot="nameplate"`.
- **Its size can be known before it is drawn:** a pure function, text to stage pixels, like `stampSize`. `room-signs.ts` uses it in place of its own numbers.
- **It fits its container:** short of room it gives up its sides first, then its letters shrink, and it never grows wider than its room; one line, always. The screws of `special` then sit in the upper corners, and are left out where they would touch a letter there too.
- **Hidden from screen readers,** like `Stamp`: what it names says so itself.
- It takes no focus and doesn’t move by itself. The lights’ fade stays the game’s.

It is a component of its own and not a `variant` of `Tag`: a tag is a word in a line of text and is read out with it.

### In Postmortem

1. Signs, names on the board and every name in the cast row are `Nameplate`s (decided). The X tile has one too (decided), so the whole row is built alike. It reads “Cross” on desktop (the user’s choice, P175) and “X” on a phone; a screen reader still hears “Cross out”.
2. The word “Target” goes, on desktop and phone. Screen readers still hear “, the target”.
3. Things look like people. A look of their own would say nothing new: the only thing in a cast is the target.
4. A name on the board is the cast row’s one word (`cardName`): “Yoghurt”, not “Nadia’s yoghurt”. This ends fault 1.
5. The plate sits lower: it begins right under the feet and reaches into the cell below, where nobody else can be (a column has one person), so it covers no figure. Where a sign is on the wall there it begins at the sign’s foot, on the front wall’s bricks too. Where those have too little room, on a phone, it stands on the sign, over the legs (the user’s choice, P218), or over the head of someone low (`nameSpot`). It lies under the marks and the cursor there.
6. Names on the board are light badges, room signs stay dark (the user’s choice, P217), so the two are told apart at a glance. On the board the target’s plate follows the same switch as everyone’s. Names stay off where the player wants them off.
7. In the cast row the plate lies on its portrait (decided): its middle on the portrait’s bottom line, over the frame and the marks, so portrait, plate and key are one thing. Only its lower half takes room. The key sits in the portrait’s upper left corner, flush with the frame (decided), so the name keeps the letters it has without one and the row needs no `FaceInfo`. The pin stays in the upper right.
8. Low phones without names keep the target’s plate. It lies whole on the picture, its foot on the lower edge: half of it below would cost the statements that height, and the ghost’s question, which has to begin right under the faces, covered it. The same where a long hint covers the names.
9. In the cast row a plate keeps what the plain name does today: all have one letter size, someone placed has a quieter one, and the keyboard’s focus shows as a line below the plate. A plate is 90% as wide as its face, whatever the name (the user's wish), here and on the incident screen. A long name may take up to the whole width, on phones and on desktop, so nobody's letters get smaller for it (the user's choices, P185). Room signs and names on the board stay as wide as their words.
10. A sign’s letters are 4.75 stage pixels high at most where it isn’t made larger for a small phone, not 5: larger letters make a higher plate, which hides more of whoever stands there. A sign is centred on the white edge of the wall under its room, the front wall’s too (the user’s choice, 2027-01-01: the room above a sign is always the one it names), and a long name gives up most of the room beside its letters, where its plate is wider than one cell. With every incident’s solution placed it hides no face and at most an eighth of a person. Where a sign would hide less of someone there, it may reach over the walls beside it.
11. The X tile gets the dark ground that placed people and things have (decided). The X on it stays bright.
12. On the incident screen the target’s large portrait has the brass plaque. On a low phone its picture is 38 stage pixels instead of 24, or its letters were 6 CSS pixels high. The suspects have plates too (the user's wish: plates wherever they fit, not only in the game), all with one letter size, and their job is the plate’s second line, smaller and quieter, a `NameplateInfo` (the user’s choice, P170 A). On faces under 70 CSS pixels, on phones and in small windows, long jobs have a short form there (“Dog”, “Coach”, `SHORT_JOBS`); phones that are low, or narrower than 357, show none. A screen reader always hears them in full, as “Leni, Office dog”. Nothing there can be pressed, so they are `NamedPortrait`s in a `PortraitList`, not `Face`s. Not plates: the photo’s caption, the office guide’s captions, names in sentences.

### Limits on the look

- Yellow is Blip UI’s “look here” and the frame of who is picked, so the brass has to stay clearly browner and darker than it, also beside a picked face and under simulated colour blindness.
- Red marks what is wrong on the board: the red sheet, the “no” sign.
- Cream enamel is the player’s own marks: the X, the pin, the “?”.

## To try while building

- Brass beside the yellow frame, when the target is the one picked.
- The brass plate with its screws at a phone’s 45 CSS pixels.

## Done when

- `Nameplate` has its story, page, examples and `*.blip-rules.yaml`, and the visual tests cover every variant wide, at 1x and tall.
- An example and a visual test show a plate with a key, in all variants that take one.
- A test holds the contrast of every plate: 7:1, and 4.5:1 dimmed.
- `signs.test.ts` and `room-signs.test.ts` pass with the new sizes for all incidents, drafts and templates.
- The flows that look for the word “Target” (`board.spec.ts`, `accuse.spec.ts`) look for the plate instead.
- `postmortem-spec.md` says the same: the cast row’s “Target” and “names” lines, and the rooms’ signs.
- Both packages have a changeset.
