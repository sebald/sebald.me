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

| Rule          | Fault                                                                    |
| ------------- | ------------------------------------------------------------------------ |
| `washed`      | more in-between colours than the cast, what blurring or shrinking leaves |
| `outline`     | much less dark edge than the cast                                        |
| `transparent` | half transparent pixels                                                  |
| `holes`       | missing pixels inside a body                                             |
| `blocky`      | pixels of double size                                                    |
| `face`        | the middle of the face lost its main colour (skin, a beard)              |
| `floating`    | someone sits above the floor                                             |
| `air-pose`    | a drawing made for the air is shown on the floor                         |
| `height-jump` | the body leaps up or down between two pictures                           |
| `unbalanced`  | someone stands still with the body far beside the only foot              |

## A set

A folder with

- `cast.json`: the people, the rooms, where each one's eyes are in the guard
  drawing, who sits on a chair, and the exceptions: findings that are meant to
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
- It misses some hovering seats, where a leg or a prop fills the gap: look at
  every seat
- Faces are compared with the person's guard drawing. If that one is broken,
  the others are reported instead of it
- A drawing repaired by removing in-between colours passes `washed` without
  looking as good as one drawn crisp. Judge repaired drawings by eye
- It cannot tell whether a pose is funny or a rhythm feels right
