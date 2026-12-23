# Motion studio

Checks a cast's pixel art: each drawing against the rest of the cast, and each
move picture by picture as the player really shows it. Built for Pushback's
duels.

```bash
pnpm motion:studio check <set>             # judge everything, exit 1 on a fault
pnpm motion:studio review <set>            # a page to look at every finding and decide on it
pnpm motion:studio view <set> [<old set>]  # a page to step through every move, old beside new
pnpm motion:studio strip <set> jo:bo:win:2,12,26 # the pictures drawn at these moments
pnpm motion:studio validate <set>          # plant known faults, count what is noticed
```

It needs an installed Chrome. `pnpm test` covers the rules on a small made-up
cast, without a browser.

## What it finds

| Rule          | Fault                                                                        |
| ------------- | ---------------------------------------------------------------------------- |
| `washed`      | more in-between colours than the cast, what blurring or shrinking leaves     |
| `smudged`     | many faint colour steps but few clear lines: a soft drawing made crisp again |
| `outline`     | much less dark edge than the cast                                            |
| `rim`         | the edge of the head has another colour than in the person's other drawings  |
| `transparent` | half transparent pixels                                                      |
| `holes`       | missing pixels inside a body                                                 |
| `blocky`      | pixels of double size                                                        |
| `face`        | the middle of the face lost its main colour (skin, a beard)                  |
| `floating`    | someone sits above the floor                                                 |
| `air-pose`    | a drawing made for the air is shown on the floor                             |
| `height-jump` | the body leaps up or down between two pictures                               |
| `unbalanced`  | someone stands still with the body far beside the only foot                  |
| `jerky`       | the body jumps, or halts for a moment, in the middle of a movement           |
| `sliding`     | someone glides 24 px or more over the floor in one drawing, without a hop    |
| `flash`       | a pose is shown for only one or two pictures                                 |
| `stiff`       | someone does not move for 1.5 seconds, and nothing else on the stage does    |

The last four judge how a move flows. They only say where to look: a shove may
slide, for example. For `stiff` a breath of the other one is no movement. Who is hit
by the same attack shares a script, so its mistake is reported once.

## Reviewing by eye

`review` writes one page to open in a browser. Each finding asks what to look
for and shows the place up close: as it is, with the pixels marked, and where it
helps on a drawing without the fault. The whole drawing can be flipped with the
person's others. A move can be played instead, at full speed, slowly or picture by
picture, with the body's path in dots: close together is slow, far apart fast. Decide
whether it is a fault or meant to be so. Below are all drawings, to write down what the studio missed. "Copy
result" gives the list of faults and the `exceptions` for `cast.json`. The
browser remembers decisions until the drawing changes.

## A set

A folder with

- `cast.json`: the people, the rooms, where each one's eyes are in the guard
  drawing, who sits on a chair, the row where the floor should be in each sitting
  drawing (`seats`), and the exceptions: findings that are meant to
  be so, each with its reason (`Manifest` in `cli/art-set.ts`)
  `attacks` names the special attacks `engine.js` knows beside the usual one.
  Without it they are not played and not judged. `props` names drawings of
  things, like a paper plane, that the rules for a body skip
- `atlas.json` and `atlas-<who>.png`: each person's drawings and where they are
- `stage-<room>.png`: the rooms
- `engine.js`: the player, a global `makeDuel` (`Player` in `cli/player.ts`)

Without `engine.js` only the drawings are judged. Art with one file per drawing
needs no atlas: `files` in `cast.json` names the folder and the drawings, `guard`
the one the others are compared with. `sets/postmortem-endings` is such a set, on
Postmortem's own art.

The rules know these drawings by name: `k1` guard, `k5` win (in the air), `k6`
lose (sitting), `h4` thrown up, `h5` sitting after a fall, `h6` getting up,
`blink`.

## What it cannot do

- The limits are tuned on Pushback's cast. Run `validate` on a new one before
  trusting a clean result
- A sitting drawing without a mark in `seats` is judged by its outline, which
  misses some hovering ones (3 of 14 planted), where a leg or a prop fills the
  gap. No other way to read the outline did better. `check` lists the seats
  without a mark
- A mark is only as good as the eye that set it, and has to be set again when
  the drawing changes
- `smudged` has a narrow margin on real drawings (limit 1.9 times the
  cast's; the weakest noticed one has 2.0, a later good one 1.89; planted damage
  starts far above). Look at a drawing close to the limit before believing it.
  Dark or low-contrast clothes raise it, stripes and checks too. It noticed
  the attack drawings of a weak Sam but not the hit drawings, which scored like
  Sam's main poses
- Whether a person's drawings use the same shades is not checked. Every way
  tried depended on one exact limit
- `rim` needs three drawings of a person. Its limit lies between Pushback's
  drawings (0.114 at most) and only two real cases (0.18 and 0.25)
- On Postmortem's endings `smudged`, `outline` and `holes` mostly report what is
  meant: dark clothes, coloured outlines, gaps beside an arm
- Sizes are in art pixels of a 480 x 270 stage: the head, the feet, a leap
- Moves are played with the acting person on the left, in the first room only
- The limits of `jerky`, `sliding`, `flash` and `stiff` come from Pushback's moves
  only, just above what looks right there. They follow the whole figure: an arm or
  a prop that jerks within the drawings goes unnoticed, and so does a missing
  wind-up or a hit without weight
- It cannot tell whether a pose is funny or a rhythm feels right
