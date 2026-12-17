# Learn a skill

The party has skill points and nothing to spend them on. Add a screen where
they learn skills.

- It lists `SKILLS` from `src/game/village.ts`: whose each is, what it does and
  its cost in points.
- The points left (`village.skillPoints`) are in sight.
- A skill already learned (`village.learned`) is marked as that. One whose
  learner isn't at its `level` yet can't be learned.
- Use the game's own `learnSkill` from `src/game/village-state.ts`.
- Works with the keyboard and on a touch screen.

Register it as `learn-skills` in `src/screens/index.ts`; it opens with
`?screen=learn-skills`.
