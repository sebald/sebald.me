# Motion studio

Checks a cast's pixel art: each drawing against the rest of the cast, and each
move picture by picture as the player really shows it. Built for Pushback's
duels.

```bash
pnpm motion:studio check <set>             # judge everything, exit 1 on a fault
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
| `transparent` | half transparent pixels                                                      |
| `holes`       | missing pixels inside a body                                                 |
| `blocky`      | pixels of double size                                                        |
| `face`        | the middle of the face lost its main colour (skin, a beard)                  |
| `floating`    | someone sits above the floor                                                 |
| `air-pose`    | a drawing made for the air is shown on the floor                             |
| `height-jump` | the body leaps up or down between two pictures                               |
| `unbalanced`  | someone stands still with the body far beside the only foot                  |

## A set

A folder with

- `cast.json`: the people, the rooms, where each one's eyes are in the guard
  drawing, who sits on a chair, the row where the floor should be in each sitting
  drawing (`seats`), and the exceptions: findings that are meant to
  be so, each with its reason (`Manifest` in `cli/art-set.ts`)
- `atlas.json` and `atlas-<who>.png`: each person's drawings and where they are
- `stage-<room>.png`: the rooms
- `engine.js`: the player, a global `makeDuel` (`Player` in `cli/player.ts`)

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
- Sizes are in art pixels of a 480 x 270 stage: the head, the feet, a leap
- Moves are played with the acting person on the left, in the first room only
- It cannot tell whether a pose is funny or a rhythm feels right
