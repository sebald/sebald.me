---
'@sebald/blip-ui': minor
---

The pattern Options (`blip docs options`): a game's options as pages of steppers under tabs, each change counting at once, Back and Defaults as buttons. `Stepper` takes `range`, for a volume or a brightness: it stops at its ends, the arrow there dim, a push past it bumps, a tap steps by the nearer arrow. `Tabs` `keys` is now `'arrows' | 'shoulders'` (was a boolean; `keys` is `keys="arrows"`): `shoulders` turns the pages with Q and E, leaving the arrows to the rows, and the focus goes to the same row of the next page. Every `TabPanel` stays mounted, stacked in one place, the pages not open unseen and `inert`: the window keeps the size of its largest page, and a menu or a form on a page not open takes no keys (`ReachContext`). A `PickerItem`'s refusal is read out at every refusal, and a `short` value says `short` to a screen reader. A `PickerWindow` focuses its first control past a stepper's hidden input
