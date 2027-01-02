# Hidden objects

Like the adventure games the scenes are drawn after: hovering names an object
("Look at lantern"), clicking shows a remark about it that stays while the
pointer rests on the object. Each object's first click is tracked as `Look At`.
Mouse and trackpad only; touch screens see the plain scene.

```yaml
image:
  src: ./scene.webp
  poster: ./poster.png
  hotspots:
    - name: lantern
      remark: Burning for the next one. There’s always a next one.
      at: [213, 55, 17, 30] # x, y, width, height
```

- `at` is in native pixels of `native.png`, which has to stay in the folder.
- A short lowercase name, and a remark that is never content the note needs:
  the scene is hidden from assistive technology.
- Three or four objects (five at most), each box tight around its object, about
  10% of the scene in all. If most of the scene answers, the "Look at …" over
  empty scenery disappears and so does the curiosity. Pick what is funny or
  carries the note's idea, not every prop.
- Small objects before the larger ones they sit on, the first match wins.
- The sentence line covers the bottom of the scene while the pointer is over
  it, so prefer objects that don't sit entirely in the lowest tenth.

Check the boxes before writing remarks. This draws the note's `hotspots` onto
its scene, numbered in their order, and prints how much they cover:

```bash
node .claude/skills/pixel-header/scripts/boxes.mjs \
  content/notes/<note>/native.png <out.png> --note content/notes/<note>/index.mdx
```

## The remarks

The voice of the old point-and-click adventures' "look at" lines: dry,
deadpan, a little absurd, and never explaining the joke.

- **Literal first, then a turn.** Start by saying plainly what the thing is,
  let the last clause tip it over: "A beetle. No map, no hat, and it’s still
  doing better than me."
- **Whoever is in the scene speaks.** If there is a character, the remark is
  theirs, in the first person, slightly self-important and slightly
  cowardly: "Two yellow eyes. I’m going to assume they’re friendly. From over
  here." Without one, a flat statement of fact works just as well: "Older
  than the internet. Never once returned a 404."
- **Understatement over punchlines.** One dry word can carry the line:
  "Refreshing.", "Show-offs.", "rudely".
- **Specific absurdity.** An oddly exact detail beats a general joke:
  "According to my map, I’m standing in a river. I’m fairly sure I’m not."
- **The note's idea stays inside the scene.** No work words (stakeholder,
  roadmap, sprint, estimate, legacy, company); the theme comes through the
  objects themselves: the old bridge copied "every crack, faithfully
  reproduced", the map that "just stops".
- **Short.** One to three short sentences, at most about 100 characters; the line is
  read in passing. Curly apostrophes (’), no quotes (the line adds them).
- **Vary the jokes across a scene.** Two remarks that make the same point
  cancel each other out.

Write two or three options per object and let the author pick, with a
recommendation; the remarks are their voice.
