# What we've done

Players like to see what they've done and what's left. Add a screen of deeds.

- It lists `DEEDS` from `src/game/village.ts`: each one's name, what to do, and how
  far along it is out of its `goal` (`village.deeds` has the count; a deed not
  in it hasn't been started).
- Deeds that are done are marked, and come after the others.

Register it as `deeds` in `src/screens/index.ts`; it opens with
`?screen=deeds`.
