# Sort the pack

The pack lists things in the order they were picked up, and a big pack is hard
to read. Change the pack screen (`src/screens/pack.tsx`); don't add a new one.

- The player can sort the list by name, by count (most first) or by price (most
  expensive first; `price` in `ITEMS`).
- Which sort is on is shown. It starts on name.
- Items that tie keep their name order.
- Everything the pack screen does now still works.

It opens with `?screen=pack`, as it does now.
