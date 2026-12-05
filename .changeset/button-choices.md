---
'@sebald/blip-ui': minor
---

A `Button` among a window's choices is its word and the cursor, no box: `Window`, `Dialog` and `TabPanel` tell their buttons through `PartsContext`. Everywhere else it stays the boxed key. New `look` prop (`key` | `word`) overrides what the parent says
