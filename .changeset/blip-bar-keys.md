---
'@sebald/blip-ui': patch
---

A framed `ActionBar` without an `ActionBarPrimary` keeps its keys on every wide stage, and `ActionBarMenu` takes `keys` and `aria-keyshortcuts`, shown as on the buttons ("More (Esc)"). A menu opened with Escape is no longer closed by that same press.
