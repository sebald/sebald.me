---
'@sebald/blip-ui': patch
---

`blip validate` reads a `PickerWindow` as a window of its own: a form or a menu stacked over a picked item (pick, then edit) no longer counts against the menu's `Window` (C-WINDOW-1), a `PickerWindow` that is a menu and a form at once is reported, and Pickers on the two branches of one `cond ? a : b` (an `Empty`'s or the list's) no longer count as two.
