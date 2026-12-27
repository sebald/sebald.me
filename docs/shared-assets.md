# Shared assets for the games

The plan for what Postmortem and Pushback share beyond Blip UI. Decided (desk 69 and 73), not built. It starts once both games are in `main`: before that, sharing files would mean keeping copies on two branches in step by hand.

## What goes where

One new package beside Blip UI, working name `packages/game-assets` (`@sebald/game-assets`). The name is not decided.

| Where           | What                                                                                                                                |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Blip UI         | Controls, windows, bubbles, how sound is played. No characters, no pictures                                                         |
| The new package | What is the same in both games: the ghost, and a “who is who” of the cast (name, job, clothes, colours, approved reference picture) |
| Each game       | Its own figures, scenes and story. Postmortem’s figures are small with big heads, Pushback’s larger and more detailed               |

- Something moves there only once two games really use it.
- A game imports only the pieces it needs (by subpath), so no page gets heavier. Check with `pnpm perf:check`.
- For shared pieces the approved original and its Gemini prompt are kept in the package. Drafts are not.

## Animations

- What belongs to the thing itself comes with it: the ghost floating, pointing and talking, each with a still version for reduced motion.
- Movements of one game stay in that game, such as Pushback’s punches.
- The principles go on one page in the docs, with only what has proved itself in both games.
- A preview shows every asset with all its movements in one place.

## Versions

- Changesets, as for Blip UI: a version and a changelog. The number is a record; both games always use the newest state in the repo.
- Both games’ tests run whenever the package changes, so the workflows’ path filters need it.
- If one game should keep an old look, the new one gets a name of its own beside it (`bo-2`), not a second version of the package.
- A test flags a game whose figure no longer matches the “who is who”. How it can tell is open.

## Order

1. **The ghost with its movements.** Compare the two games’ copies, then one source for both. After it the page of principles and the preview. Nothing visible changes without the user seeing a picture first.
2. **The “who is who”.** Nine people are in both games. Postmortem has Rosa where Pushback has Kim: whether that stays is open.
3. Anything else only when a second game needs it.
